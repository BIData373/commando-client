import { findLast } from "lodash"
import { useEffect, useRef, useState } from "react"
import type { SourceWithTasksDto } from "src/api/model"
import { useExtractSource } from "src/api/source/source"
import { useCreateSourceAttachment } from "src/api/source-attachment/source-attachment"
import { getDraftTaskIds, useSourceDrafts } from "./useSourceDrafts"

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
	const hasStartedRef = useRef(false)

	const { mutateAsync: createAttachment, isPending: isUploading } =
		useCreateSourceAttachment(errorToastOptions)
	const { mutateAsync: extractSource, isPending: isRequesting } =
		useExtractSource(errorToastOptions)
	const { publishDrafts, discardDrafts } = useSourceDrafts(workspaceId)

	async function discard() {
		if (!hasStartedRef.current) {
			return
		}

		hasStartedRef.current = false
		await discardDrafts(sourceId)
	}

	// Left by navigating away without saving or discarding
	// biome-ignore lint/correctness/useExhaustiveDependencies: reads the latest discard on unmount only
	useEffect(() => () => void discard(), [])

	async function start(file: File) {
		fileRef.current = file
		setHasStartFailed(false)

		try {
			const attachment = await createAttachment({
				data: { sourceId, attachment: file, visibleToAssignees: false },
			})

			hasStartedRef.current = true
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

	/** Publishes the rows whose tasks are still drafts; every other draft of the discussion goes. */
	async function publish(rows: { taskId?: number; isDraft?: boolean }[]) {
		if (!hasStartedRef.current) {
			return true
		}

		const draftTaskIds = getDraftTaskIds(rows)

		if (draftTaskIds.length === 0) {
			await discard()
			return true
		}

		const isPublished = await publishDrafts(sourceId, draftTaskIds)
		hasStartedRef.current = !isPublished
		return isPublished
	}

	return {
		attachmentId,
		isStarting: isUploading || isRequesting,
		hasStartFailed,
		start,
		retryStart,
		publish,
		discard,
	}
}
