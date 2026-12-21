import { useRef, useState } from "react"
import type { SourceWithTasksDto } from "src/api/model"
import { getGetSourceQueryKey, useExtractSource } from "src/api/source/source"
import { useCreateSourceAttachment } from "src/api/source-attachment/source-attachment"
import { invalidateQueries } from "src/query-client"
import { useSourceDrafts } from "./useSourceDrafts"

const errorToastOptions = {
	mutation: { meta: { toast: { error: true } } },
} as const

/**
 * Extracts tasks from a file into an existing discussion. The server keeps the file as an internal
 * document and creates the tasks as drafts; ExtractionTasksTable then follows the extraction.
 * Saving publishes the drafts that are kept; leaving without saving deletes them and the document.
 */
export function useDiscussionTaskExtraction(
	source: Pick<SourceWithTasksDto, "id" | "workspaceId">,
) {
	const { id: sourceId, workspaceId } = source
	const [attachmentId, setAttachmentId] = useState<number>()
	const [hasStartFailed, setHasStartFailed] = useState(false)
	const fileRef = useRef<File | null>(null)
	const startRef = useRef<Promise<number | undefined>>(undefined)

	const { mutateAsync: createAttachment, isPending: isUploading } =
		useCreateSourceAttachment(errorToastOptions)
	const { mutateAsync: extractSource, isPending: isRequesting } =
		useExtractSource(errorToastOptions)
	const { publishDrafts, discardDrafts } = useSourceDrafts(workspaceId)
	const hasExtraction = attachmentId !== undefined

	// Waits for a start in flight, so cancelling mid-extraction still deletes its document
	async function discard() {
		const uploadedId = await startRef.current
		if (uploadedId !== undefined) {
			await discardDrafts(sourceId, uploadedId, true)
		}
	}

	async function uploadAndExtract(file: File) {
		let uploadedId: number | undefined

		try {
			const attachment = await createAttachment({
				data: { sourceId, attachment: file, visibleToAssignees: false },
			})
			uploadedId = attachment.id

			await extractSource({
				pathParams: { id: sourceId, attachmentId: uploadedId },
			})

			setAttachmentId(uploadedId)
			invalidateQueries([getGetSourceQueryKey({ id: sourceId })])
		} catch (error) {
			console.error("Failed to start the task extraction", error)
			setHasStartFailed(true)
		}

		return uploadedId
	}

	function start(file: File) {
		fileRef.current = file
		setHasStartFailed(false)
		startRef.current = uploadAndExtract(file)
	}

	function retryStart() {
		if (fileRef.current) {
			start(fileRef.current)
		}
	}

	/** Publishes the saved tasks, in the order given; every other draft of the discussion goes. */
	async function publish(taskIds: number[]) {
		if (!hasExtraction) {
			return true
		}

		return await publishDrafts(sourceId, taskIds)
	}

	return {
		attachmentId,
		hasExtraction,
		isStarting: isUploading || isRequesting,
		hasStartFailed,
		start,
		retryStart,
		publish,
		discard,
	}
}
