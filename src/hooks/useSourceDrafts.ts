import {
	getGetSourceQueryKey,
	getGetSourceReviewQueryKey,
	getListSourcesQueryKey,
	useDiscardSourceExtraction,
	usePublishSourceTasks,
} from "src/api/source/source"
import { useDeleteSourceAttachment } from "src/api/source-attachment/source-attachment"
import { getListTaskRowsQueryKey } from "src/api/task/task"
import { invalidateQueries } from "src/query-client"

const errorToastOptions = {
	mutation: { meta: { toast: { error: true } } },
} as const

/**
 * Publishes or discards the draft tasks an AI extraction left in a discussion. Publishing keeps only
 * the given drafts and deletes the rest of their document's; discarding deletes them all, along
 * with the document itself when it was uploaded for the extraction.
 */
export function useSourceDrafts(workspaceId: number) {
	const { mutateAsync: publishSourceTasks } =
		usePublishSourceTasks(errorToastOptions)
	const { mutateAsync: discardSourceExtraction } =
		useDiscardSourceExtraction(errorToastOptions)
	const { mutateAsync: deleteSourceAttachment } =
		useDeleteSourceAttachment(errorToastOptions)

	function invalidateSource(sourceId: number) {
		invalidateQueries([
			getGetSourceQueryKey({ id: sourceId }),
			getGetSourceReviewQueryKey({ id: sourceId }),
			getListSourcesQueryKey({ workspaceId }),
			getListTaskRowsQueryKey({ workspaceId }),
		])
	}

	async function publishDrafts(sourceId: number, taskIds: number[]) {
		try {
			await publishSourceTasks({
				pathParams: { id: sourceId },
				data: { taskIds },
			})
			return true
		} catch (error) {
			console.error("Failed to publish the extracted tasks", error)
			return false
		} finally {
			invalidateSource(sourceId)
		}
	}

	async function discardDrafts(
		sourceId: number,
		attachmentId: number,
		withDocument = false,
	) {
		try {
			if (withDocument) {
				await deleteSourceAttachment({ pathParams: { id: attachmentId } })
			} else {
				await discardSourceExtraction({
					pathParams: { id: sourceId, attachmentId },
				})
			}
			return true
		} catch (error) {
			console.error("Failed to discard the extracted tasks", error)
			return false
		} finally {
			invalidateSource(sourceId)
		}
	}

	return { publishDrafts, discardDrafts }
}
