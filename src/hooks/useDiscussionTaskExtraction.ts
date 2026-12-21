import { findLast } from "lodash"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import type { SourceWithTasksDto } from "src/api/model"
import { useExtractSource } from "src/api/source/source"
import { useCreateSourceAttachment } from "src/api/source-attachment/source-attachment"
import { useSourceDrafts } from "./useSourceDrafts"

const errorToastOptions = {
	mutation: { meta: { toast: { error: true } } },
} as const

/** The attachment an extraction ran on: the latest one with an extraction status. */
export function findExtractionAttachment(
	source: Pick<SourceWithTasksDto, "attachments">,
) {
	return findLast(
		source.attachments,
		({ extractionStatus }) => extractionStatus != null,
	)
}

/**
 * Extracts tasks from a file into an existing discussion. The server keeps the file as an internal
 * document and creates the tasks as drafts; CreateTasksTable then follows the extraction through
 * the source. Saving publishes the drafts that are kept, leaving without saving deletes them all.
 * Deleting is safe to repeat, and the server also clears a source's old drafts on its next
 * extraction or publish, so drafts that arrive after leaving are never shown.
 */
export function useDiscussionTaskExtraction(
	source: Pick<SourceWithTasksDto, "id" | "workspaceId">,
) {
	const { id: sourceId, workspaceId } = source
	const [attachmentId, setAttachmentId] = useState<number>()
	const [hasStartFailed, setHasStartFailed] = useState(false)
	const fileRef = useRef<File | null>(null)

	const { mutateAsync: createAttachment, isPending: isUploading } =
		useCreateSourceAttachment(errorToastOptions)
	const { mutateAsync: extractSource, isPending: isRequesting } =
		useExtractSource(errorToastOptions)
	const { publishDrafts, discardDrafts } = useSourceDrafts(workspaceId)
	// Rows saved while an extraction runs are drafts too, so one publish promotes the whole table
	const hasExtraction = attachmentId !== undefined

	// Deleting drafts is safe to repeat, and it frees the document to be extracted again
	async function discard() {
		if (attachmentId !== undefined) {
			await discardDrafts(sourceId, attachmentId)
		}
	}

	// Left by navigating away without saving or discarding
	const discardOnLeave = useEffectEvent(discard)
	useEffect(() => () => void discardOnLeave(), [])

	async function start(file: File) {
		fileRef.current = file
		setHasStartFailed(false)

		try {
			const attachment = await createAttachment({
				data: { sourceId, attachment: file, visibleToAssignees: false },
			})

			await extractSource({
				pathParams: { id: sourceId, attachmentId: attachment.id },
			})

			setAttachmentId(attachment.id)
		} catch (error) {
			console.error("Failed to start the task extraction", error)
			setHasStartFailed(true)
		}
	}

	function retryStart() {
		if (fileRef.current) {
			start(fileRef.current)
		}
	}

	/** Publishes the saved tasks, in the order given; every other draft of the discussion goes. */
	async function publish(taskIds: number[]) {
		// Without an extraction nothing was saved as a draft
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
