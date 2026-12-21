import type { AxiosProgressEvent } from "axios"
import { create } from "zustand"
import type { SourceAttachmentDto, SourceWithTasksDto } from "../api/model"
import { getGetSourceQueryKey } from "../api/source/source"
import {
	createSourceAttachment,
	deleteSourceAttachment,
	updateSourceAttachment,
} from "../api/source-attachment/source-attachment"
import { getGetTaskQueryKey } from "../api/task/task"
import { toast } from "../components/Toast/toast-api"
import {
	DOCUMENT_DELETED_MESSAGE,
	DOCUMENT_GROUP_COPY,
	getGroupKey,
} from "../functions/discussion-document-copy"
import { MOVE_DOCUMENT_FAILED, UNDO_LABEL } from "../functions/toast-messages"
import { invalidateQueries, queryClient } from "../query-client"
import { generateUuid } from "../utils/uuid-utils"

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

export const useDiscussionDocumentsStore = create<DiscussionDocumentsState>(
	() => ({ uploads: [], pendingDeletionIds: [] }),
)

const uploadControllers = new Map<string, AbortController>()

function updateUpload(id: string, patch: Partial<DocumentUpload>) {
	useDiscussionDocumentsStore.setState(({ uploads }) => ({
		uploads: uploads.map((upload) =>
			upload.id === id ? { ...upload, ...patch } : upload,
		),
	}))
}

function removeUpload(id: string) {
	useDiscussionDocumentsStore.setState(({ uploads }) => ({
		uploads: uploads.filter((upload) => upload.id !== id),
	}))
}

function setPendingDeletion(id: number, isPending: boolean) {
	useDiscussionDocumentsStore.setState(({ pendingDeletionIds }) => {
		const others = pendingDeletionIds.filter((pendingId) => pendingId !== id)

		return { pendingDeletionIds: isPending ? [...others, id] : others }
	})
}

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

/** An open task shows its discussion's published files. */
function invalidateSourceTasks(sourceId: number) {
	const source = queryClient.getQueryData<SourceWithTasksDto>(
		getGetSourceQueryKey({ id: sourceId }),
	)

	invalidateQueries(
		(source?.tasks ?? []).map(({ id }) => getGetTaskQueryKey({ id })),
	)
}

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
	} catch {
		if (!controller.signal.aborted) {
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
			startedAt: startedAt + index,
		}),
	)

	useDiscussionDocumentsStore.setState(({ uploads }) => ({
		uploads: [...uploads, ...newUploads],
	}))
	newUploads.forEach(runUpload)
}

export function cancelUpload(id: string) {
	uploadControllers.get(id)?.abort()
	removeUpload(id)
}

export function retryUpload(id: string) {
	const upload = useDiscussionDocumentsStore
		.getState()
		.uploads.find((candidate) => candidate.id === id)

	if (!upload) {
		return
	}

	const restarted = { ...upload, status: UploadStatus.UPLOADING, progress: 0 }
	updateUpload(id, restarted)
	runUpload(restarted)
}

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

export async function moveDocument({
	id,
	sourceId,
	visibleToAssignees,
}: SourceAttachmentDto) {
	setVisibility(sourceId, id, !visibleToAssignees)

	try {
		await updateSourceAttachment(
			{ id },
			{ visibleToAssignees: !visibleToAssignees },
		)
		toast.success(
			DOCUMENT_GROUP_COPY[getGroupKey(visibleToAssignees)].movedMessage,
		)
	} catch {
		setVisibility(sourceId, id, visibleToAssignees)
		toast.failure(MOVE_DOCUMENT_FAILED)
	} finally {
		invalidateSourceQueries()
		invalidateSourceTasks(sourceId)
	}
}

async function commitDeletion({ id, sourceId }: SourceAttachmentDto) {
	try {
		await deleteSourceAttachment({ id })
		updateCachedAttachments(sourceId, (attachments) =>
			attachments.filter((attachment) => attachment.id !== id),
		)
	} catch {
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
