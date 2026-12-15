import { partition } from "lodash"
import { useEffect } from "react"
import { getGetSourceQueryKey } from "src/api/source/source"
import { useListTaskRows } from "src/api/task/task"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries } from "src/query-client"

/** The discussion's task rows, split into active and workspace-archived. */
export function useDiscussionTasks(sourceId: number) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()

	const {
		data: rows = [],
		isLoading,
		queryKey,
		dataUpdatedAt,
	} = useListTaskRows({ workspaceId, sourceId })

	// The header KPI comes from the discussion itself: refresh it whenever the rows change,
	// including changes made elsewhere, such as a status changed in the task panel
	useEffect(() => {
		if (dataUpdatedAt) {
			invalidateQueries([getGetSourceQueryKey({ id: sourceId })])
		}
	}, [dataUpdatedAt, sourceId])

	const [archived, active] = partition(rows, (row) => !!row.workspaceArchivedAt)

	return { active, archived, isLoading, listQueryKey: queryKey }
}
