import type { AxiosProgressEvent } from "axios"
import { useSyncExternalStore } from "react"
import type { SourceAttachmentDto, SourceWithTasksDto } from "../api/model"
import { getGetSourceQueryKey } from "../api/source/source"
import {
	createSourceAttachment,
	deleteSourceAttachment,
	updateSourceAttachment,
} from "../api/source-attachment/source-attachment"
import { toast } from "../components/Toast/toast-api"
import { DOCUMENT_DELETED_MESSAGE } from "../functions/discussion-document-utils"
import { UNDO_LABEL } from "../functions/toast-messages"
import { queryClient } from "../query-client"
import { generateUuid } from "../utils/uuid-utils"
import {
	isMockDocument,
	MOCK_DISCUSSION_DOCUMENTS,
	mockDeleteDocument,
	mockMoveDocument,
	mockUpload,
} from "./discussion-documents-mock"

// Module-level on purpose: uploads and pending deletions must outlive the screen,
// so leaving the documents tab does not stop an upload or cancel a deletion.

export const UploadStatus = {
	UPLOADING: "UPLOADING",
	FAILED: "FAILED",
} as const

export type UploadStatus = (typeof UploadStatus)[keyof typeof UploadStatus]

export interface DocumentUpload {
	id: string
	sourceId: number
	file: File
	visibleToAssignees: boolean
	status: UploadStatus
	/** 0-100, or null when there is no progress data to show (spinner instead of a bar). */
	progress: number | null
	startedAt: number
}

interface DiscussionDocumentsState {
	uploads: DocumentUpload[]
	/** Deleted in the UI, waiting for the undo toast to close before the server call. */
	pendingDeletionIds: number[]
}

let state: DiscussionDocumentsState = { uploads: [], pendingDeletionIds: [] }
const listeners = new Set<() => void>()
const uploadControllers = new Map<string, AbortController>()

function setState(patch: Partial<DiscussionDocumentsState>) {
	state = { ...state, ...patch }
	listeners.forEach((listener) => {
		listener()
	})
}

function subscribe(listener: () => void) {
	listeners.add(listener)

	return () => {
		listeners.delete(listener)
	}
}

function getSnapshot() {
	return state
}

export function useDiscussionDocumentsStore() {
	return useSyncExternalStore(subscribe, getSnapshot)
}

function updateUpload(id: string, patch: Partial<DocumentUpload>) {
	setState({
		uploads: state.uploads.map((upload) =>
			upload.id === id ? { ...upload, ...patch } : upload,
		),
	})
}

function removeUpload(id: string) {
	setState({ uploads: state.uploads.filter((upload) => upload.id !== id) })
}

function setPendingDeletion(id: number, isPending: boolean) {
	const others = state.pendingDeletionIds.filter(
		(pendingId) => pendingId !== id,
	)
	setState({ pendingDeletionIds: isPending ? [...others, id] : others })
}

// ─── Query cache ────────────────────────────────────────────────────────────

function updateCachedAttachments(
	sourceId: number,
	update: (attachments: SourceAttachmentDto[]) => SourceAttachmentDto[],
) {
	queryClient.setQueryData<SourceWithTasksDto>(
		getGetSourceQueryKey({ id: sourceId }),
		(source) =>
			source && { ...source, attachments: update(source.attachments) },
	)
}

/** Refreshes the discussion, the discussions list (file counts) and attachment queries. */
function invalidateSourceQueries() {
	queryClient.invalidateQueries({
		predicate: ({ queryKey: [key] }) =>
			typeof key === "string" && key.startsWith("/source"),
	})
}

// ─── Uploads ────────────────────────────────────────────────────────────────

/** Past 100% the server is still storing the file, so the bar gives way to the spinner. */
function toProgressPercent({ progress }: AxiosProgressEvent): number | null {
	if (progress === undefined || progress >= 1) {
		return null
	}

	return Math.round(progress * 100)
}

async function runUpload({
	id,
	sourceId,
	file,
	visibleToAssignees,
}: DocumentUpload) {
	const controller = new AbortController()
	uploadControllers.set(id, controller)

	try {
		// TEMPORARY: see discussion-documents-mock.ts
		if (MOCK_DISCUSSION_DOCUMENTS) {
			await mockUpload({
				sourceId,
				file,
				visibleToAssignees,
				onProgress: (progress) => updateUpload(id, { progress }),
				signal: controller.signal,
			})
			removeUpload(id)
			return
		}

		const created = await createSourceAttachment(
			{ sourceId, attachment: file, visibleToAssignees },
			{
				onUploadProgress: (event) =>
					updateUpload(id, { progress: toProgressPercent(event) }),
			},
			controller.signal,
		)

		updateCachedAttachments(sourceId, (attachments) => [
			...attachments,
			created,
		])
		removeUpload(id)
		invalidateSourceQueries()
	} catch (error) {
		if (!controller.signal.aborted) {
			console.error("Failed to upload document", error)
			updateUpload(id, { status: UploadStatus.FAILED, progress: null })
		}
	} finally {
		uploadControllers.delete(id)
	}
}

export function startUploads(
	sourceId: number,
	files: File[],
	visibleToAssignees: boolean,
) {
	const startedAt = Date.now()
	const newUploads = files.map(
		(file, index): DocumentUpload => ({
			id: generateUuid(),
			sourceId,
			file,
			visibleToAssignees,
			status: UploadStatus.UPLOADING,
			progress: 0,
			// Keeps the selection order stable inside one batch
			startedAt: startedAt + index,
		}),
	)

	setState({ uploads: [...state.uploads, ...newUploads] })
	newUploads.forEach(runUpload)
}

export function cancelUpload(id: string) {
	uploadControllers.get(id)?.abort()
	removeUpload(id)
}

export function retryUpload(id: string) {
	const upload = state.uploads.find((candidate) => candidate.id === id)

	if (!upload) {
		return
	}

	const restarted = { ...upload, status: UploadStatus.UPLOADING, progress: 0 }
	updateUpload(id, restarted)
	runUpload(restarted)
}

// ─── Move & delete ──────────────────────────────────────────────────────────

function setVisibility(
	sourceId: number,
	attachmentId: number,
	visibleToAssignees: boolean,
) {
	updateCachedAttachments(sourceId, (attachments) =>
		attachments.map((attachment) =>
			attachment.id === attachmentId
				? { ...attachment, visibleToAssignees }
				: attachment,
		),
	)
}

// FIX: success/failure toasts are specced (8ג) but not designed yet; a failure rolls back silently
export async function moveDocument({
	id,
	sourceId,
	visibleToAssignees,
}: SourceAttachmentDto) {
	// TEMPORARY: see discussion-documents-mock.ts
	if (isMockDocument(id)) {
		mockMoveDocument(id)
		return
	}

	setVisibility(sourceId, id, !visibleToAssignees)

	try {
		await updateSourceAttachment(
			{ id },
			{ visibleToAssignees: !visibleToAssignees },
		)
	} catch (error) {
		console.error("Failed to move document", error)
		setVisibility(sourceId, id, visibleToAssignees)
	} finally {
		invalidateSourceQueries()
	}
}

// FIX: the failure toast is specced (8ו) but not designed yet; a failure brings the file back silently
async function commitDeletion({ id, sourceId }: SourceAttachmentDto) {
	// TEMPORARY: see discussion-documents-mock.ts
	if (isMockDocument(id)) {
		mockDeleteDocument(id)
		setPendingDeletion(id, false)
		return
	}

	try {
		await deleteSourceAttachment({ id })
		updateCachedAttachments(sourceId, (attachments) =>
			attachments.filter((attachment) => attachment.id !== id),
		)
	} catch (error) {
		console.error("Failed to delete document", error)
	} finally {
		setPendingDeletion(id, false)
		invalidateSourceQueries()
	}
}

/**
 * The server deletes for good, so the file is only hidden until the undo toast
 * closes on its own; the DELETE request is sent then.
 */
export function deleteDocumentWithUndo(document: SourceAttachmentDto) {
	setPendingDeletion(document.id, true)

	toast.success(DOCUMENT_DELETED_MESSAGE, {
		actions: { variant: "cancel", label: UNDO_LABEL },
		onCancel: () => setPendingDeletion(document.id, false),
		onCommit: () => commitDeletion(document),
	})
}
