import {
	getGetSourceQueryKey,
	getListSourcesQueryKey,
	useDiscardSourceDrafts,
	usePublishSourceTasks,
} from "src/api/source/source"
import { getListTaskRowsQueryKey } from "src/api/task/task"
import { invalidateQueries } from "src/query-client"

const errorToastOptions = {
	mutation: { meta: { toast: { error: true } } },
} as const

/**
 * Publishes or discards the draft tasks an AI extraction left in a discussion. Publishing keeps only
 * the given drafts and deletes the rest; discarding deletes them all.
 */
export function useSourceDrafts(workspaceId: number) {
	const { mutateAsync: publishSourceTasks } =
		usePublishSourceTasks(errorToastOptions)
	const { mutateAsync: discardSourceDrafts } =
		useDiscardSourceDrafts(errorToastOptions)

	function invalidateSource(sourceId: number) {
		invalidateQueries([
			getGetSourceQueryKey({ id: sourceId }),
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

	async function discardDrafts(sourceId: number) {
		try {
			await discardSourceDrafts({ pathParams: { id: sourceId } })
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

/** The ids of the rows whose tasks are still drafts: the only ones a publish should send. */
export function getDraftTaskIds(
	rows: { taskId?: number; isDraft?: boolean }[],
) {
	return rows.flatMap(({ taskId, isDraft }) =>
		isDraft && taskId !== undefined ? [taskId] : [],
	)
}
