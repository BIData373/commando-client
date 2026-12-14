import type { AxiosProgressEvent } from "axios"
import { create } from "zustand"
import type { SourceAttachmentDto, SourceWithTasksDto } from "../api/model"
import { getGetSourceQueryKey } from "../api/source/source"
import {
	createSourceAttachment,
	deleteSourceAttachment,
	updateSourceAttachment,
} from "../api/source-attachment/source-attachment"
import { toast } from "../components/Toast/toast-api"
import { DOCUMENT_DELETED_MESSAGE } from "../functions/discussion-document-copy"
import { UNDO_LABEL } from "../functions/toast-messages"
import { queryClient } from "../query-client"
import { generateUuid } from "../utils/uuid-utils"

export enum UploadStatus {
	UPLOADING = "UPLOADING",
	FAILED = "FAILED",
}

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

interface DiscussionDocumentsStore {
	uploads: DocumentUpload[]
	/** Deleted in the UI, waiting for the undo toast to close before the server call. */
	pendingDeletionIds: number[]
	startUploads(
		sourceId: number,
		files: File[],
		visibleToAssignees: boolean,
	): void
	cancelUpload(id: string): void
	retryUpload(id: string): void
	moveDocument(document: SourceAttachmentDto): Promise<void>
	deleteDocumentWithUndo(document: SourceAttachmentDto): void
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

function setCachedVisibility(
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

/** Refreshes the discussion, the discussions list (file counts) and attachment queries. */
function invalidateSourceQueries() {
	queryClient.invalidateQueries({
		predicate: ({ queryKey: [key] }) =>
			typeof key === "string" && key.startsWith("/source"),
	})
}

/** Past 100% the server is still storing the file, so the bar gives way to the spinner. */
function toProgressPercent({ progress }: AxiosProgressEvent): number | null {
	if (progress === undefined || progress >= 1) {
		return null
	}

	return Math.round(progress * 100)
}

// Module-level on purpose: uploads and pending deletions must outlive the screen,
// so leaving the documents tab does not stop an upload or cancel a deletion.
export const useDiscussionDocumentsStore = create<DiscussionDocumentsStore>()(
	(set, get) => {
		const uploadControllers = new Map<string, AbortController>()

		function updateUpload(id: string, patch: Partial<DocumentUpload>) {
			set(({ uploads }) => ({
				uploads: uploads.map((upload) =>
					upload.id === id ? { ...upload, ...patch } : upload,
				),
			}))
		}

		function removeUpload(id: string) {
			set(({ uploads }) => ({
				uploads: uploads.filter((upload) => upload.id !== id),
			}))
		}

		function setPendingDeletion(id: number, isPending: boolean) {
			set(({ pendingDeletionIds }) => {
				const others = pendingDeletionIds.filter(
					(pendingId) => pendingId !== id,
				)

				return { pendingDeletionIds: isPending ? [...others, id] : others }
			})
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

		return {
			uploads: [],
			pendingDeletionIds: [],

			startUploads(sourceId, files, visibleToAssignees) {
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

				set(({ uploads }) => ({ uploads: [...uploads, ...newUploads] }))
				newUploads.forEach(runUpload)
			},

			cancelUpload(id) {
				uploadControllers.get(id)?.abort()
				removeUpload(id)
			},

			retryUpload(id) {
				const upload = get().uploads.find((candidate) => candidate.id === id)

				if (!upload) {
					return
				}

				const restarted = {
					...upload,
					status: UploadStatus.UPLOADING,
					progress: 0,
				}
				updateUpload(id, restarted)
				runUpload(restarted)
			},

			async moveDocument({ id, sourceId, visibleToAssignees }) {
				setCachedVisibility(sourceId, id, !visibleToAssignees)

				try {
					await updateSourceAttachment(
						{ id },
						{ visibleToAssignees: !visibleToAssignees },
					)
				} catch {
					setCachedVisibility(sourceId, id, visibleToAssignees)
				} finally {
					invalidateSourceQueries()
				}
			},

			/**
			 * The server deletes for good, so the file is only hidden until the undo toast
			 * closes on its own; the DELETE request is sent then.
			 */
			deleteDocumentWithUndo(document) {
				setPendingDeletion(document.id, true)

				toast.success(DOCUMENT_DELETED_MESSAGE, {
					actions: { variant: "cancel", label: UNDO_LABEL },
					onCancel: () => setPendingDeletion(document.id, false),
					onCommit: () => commitDeletion(document),
				})
			},
		}
	},
)
