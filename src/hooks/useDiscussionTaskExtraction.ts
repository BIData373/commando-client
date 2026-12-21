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
 * Drafts are never restored: an extraction that was not saved is gone.
 */
export function useDiscussionTaskExtraction(
	source: Pick<SourceWithTasksDto, "id" | "workspaceId">,
) {
	const { id: sourceId, workspaceId } = source
	const [attachmentId, setAttachmentId] = useState<number>()
	const [hasStartFailed, setHasStartFailed] = useState(false)
	const fileRef = useRef<File | null>(null)
	const isDiscardedRef = useRef(false)
	// The extraction request is in flight, so start() discards what it makes once it is back
	const isRequestingRef = useRef(false)
	const mayHaveDraftsRef = useRef(false)

	const { mutateAsync: createAttachment, isPending: isUploading } =
		useCreateSourceAttachment(errorToastOptions)
	const { mutateAsync: extractSource, isPending: isRequesting } =
		useExtractSource(errorToastOptions)
	const { publishDrafts, discardDrafts } = useSourceDrafts(workspaceId)

	async function discardAll() {
		mayHaveDraftsRef.current = false
		return await discardDrafts(sourceId)
	}

	// Left by navigating away without saving or discarding
	// biome-ignore lint/correctness/useExhaustiveDependencies: reads the latest refs on unmount only
	useEffect(
		() => () => {
			if (mayHaveDraftsRef.current && !isRequestingRef.current) {
				isDiscardedRef.current = true
				discardAll()
			}
		},
		[],
	)

	async function start(file: File) {
		fileRef.current = file
		isRequestingRef.current = true
		setHasStartFailed(false)

		try {
			const attachment = await createAttachment({
				data: { sourceId, attachment: file, visibleToAssignees: false },
			})

			// Closed while the file was uploading: never start the extraction
			if (isDiscardedRef.current) {
				return
			}

			mayHaveDraftsRef.current = true
			await extractSource({
				pathParams: { id: sourceId, attachmentId: attachment.id },
			})

			// Closed while the extraction was being requested: delete the drafts it made
			if (isDiscardedRef.current) {
				await discardAll()
				return
			}

			setAttachmentId(attachment.id)
		} catch (error) {
			console.error("Failed to start the task extraction", error)
			setHasStartFailed(true)
		} finally {
			isRequestingRef.current = false
		}
	}

	function retryStart() {
		if (fileRef.current) {
			start(fileRef.current)
		}
	}

	/** Publishes the rows whose tasks are still drafts; every other draft of the discussion goes. */
	async function publish(rows: { taskId?: number; isDraft?: boolean }[]) {
		if (!mayHaveDraftsRef.current) {
			return true
		}

		const draftTaskIds = getDraftTaskIds(rows)

		if (draftTaskIds.length === 0) {
			return await discardAll()
		}

		const isPublished = await publishDrafts(sourceId, draftTaskIds)
		mayHaveDraftsRef.current = !isPublished
		return isPublished
	}

	async function discard() {
		isDiscardedRef.current = true

		// Still being requested: start() deletes the drafts once the request is back
		if (isRequestingRef.current || !mayHaveDraftsRef.current) {
			return
		}

		await discardAll()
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
