import { partition } from "lodash"
import { useEffect } from "react"
import { getGetSourceQueryKey } from "src/api/source/source"
import { useListTaskRows } from "src/api/task/task"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries } from "src/query-client"

/**
 * The discussion's task rows, split into active and workspace-archived.
 * There is no rows endpoint per source, so the workspace rows (active and
 * archived together) are filtered by source. This is the same query every task
 * change already invalidates, so the tab stays in sync without extra wiring.
 */
export function useDiscussionTasks(sourceId: number) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()

	const {
		data: rows = [],
		isLoading,
		queryKey,
		dataUpdatedAt,
	} = useListTaskRows({
		workspaceId,
	})

	// The header KPI comes from the discussion itself: refresh it whenever the rows change,
	// including changes made elsewhere, such as a status changed in the task panel
	useEffect(() => {
		if (dataUpdatedAt) {
			invalidateQueries([getGetSourceQueryKey({ id: sourceId })])
		}
	}, [dataUpdatedAt, sourceId])

	const discussionRows = rows.filter((row) => row.source?.id === sourceId)
	const [archived, active] = partition(
		discussionRows,
		(row) => !!row.workspaceArchivedAt,
	)

	return { active, archived, isLoading, listQueryKey: queryKey }
}
