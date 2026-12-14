import { findLast } from "lodash"
import { useRef, useState } from "react"
import { type SourceWithTasksDto, TaskCreationType } from "src/api/model"
import {
	getGetSourceQueryKey,
	getListSourcesQueryKey,
	useExtractSource,
	useUpdateSource,
} from "src/api/source/source"
import { useCreateSourceAttachment } from "src/api/source-attachment/source-attachment"
import { getListTaskRowsQueryKey, useDeleteTask } from "src/api/task/task"
import { invalidateQueries } from "src/query-client"

const errorToastOptions = {
	mutation: { meta: { toast: { error: true } } },
} as const

/** The attachment an earlier extraction ran on, for a discussion still left as a draft by it. */
export function findExtractionAttachment(source: SourceWithTasksDto) {
	return source.draft
		? findLast(
				source.attachments,
				({ extractionStatus }) => extractionStatus != null,
			)
		: undefined
}

/**
 * Extracts tasks from a file into an existing discussion. The server keeps the file as an internal
 * document, turns the discussion into a draft and creates the tasks itself; CreateTasksTable then
 * follows the extraction through the source. Saving or discarding publishes the discussion again.
 */
export function useDiscussionTaskExtraction(source: SourceWithTasksDto) {
	const { id: sourceId, workspaceId } = source
	const [attachmentId, setAttachmentId] = useState(
		() => findExtractionAttachment(source)?.id,
	)
	const [hasStartFailed, setHasStartFailed] = useState(false)
	const fileRef = useRef<File | null>(null)
	const isDiscardedRef = useRef(false)

	const { mutateAsync: createAttachment, isPending: isUploading } =
		useCreateSourceAttachment(errorToastOptions)
	const { mutateAsync: extractSource, isPending: isRequesting } =
		useExtractSource(errorToastOptions)
	const { mutateAsync: updateSource } = useUpdateSource(errorToastOptions)
	const { mutateAsync: deleteTask } = useDeleteTask(errorToastOptions)

	function invalidateSource() {
		invalidateQueries([
			getGetSourceQueryKey({ id: sourceId }),
			getListSourcesQueryKey({ workspaceId }),
			getListTaskRowsQueryKey({ workspaceId }),
		])
	}

	async function start(file: File) {
		fileRef.current = file
		setHasStartFailed(false)

		try {
			const attachment = await createAttachment({
				data: { sourceId, attachment: file, visibleToAssignees: false },
			})

			// Closed while the file was uploading: never start the extraction
			if (isDiscardedRef.current) {
				return
			}

			await extractSource({
				pathParams: { id: sourceId, attachmentId: attachment.id },
			})

			// Closed while the extraction was being requested: undo the draft it made
			if (isDiscardedRef.current) {
				await updateSource({
					pathParams: { id: sourceId },
					data: { draft: false },
				})
				return
			}

			setAttachmentId(attachment.id)
		} catch (error) {
			console.error("Failed to start the task extraction", error)
			setHasStartFailed(true)
		} finally {
			invalidateSource()
		}
	}

	function retryStart() {
		if (fileRef.current) {
			start(fileRef.current)
		}
	}

	async function publish() {
		if (attachmentId !== undefined) {
			await updateSource({
				pathParams: { id: sourceId },
				data: { draft: false },
			})
			invalidateSource()
		}
	}

	// The extraction ran on an empty discussion, so its AI tasks are the only ones to remove
	async function discard() {
		isDiscardedRef.current = true

		if (attachmentId === undefined) {
			return
		}

		const extractedTasks = source.tasks.filter(
			({ creationType }) => creationType !== TaskCreationType.HUMAN,
		)

		await Promise.allSettled(
			extractedTasks.map(({ id }) => deleteTask({ pathParams: { id } })),
		)
		await publish()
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
