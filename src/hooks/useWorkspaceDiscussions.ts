import { useListSources } from "../api/source/source"
import { useWorkspace } from "../providers/WorkspaceProvider"

/** The current workspace's discussions; one shared query, so any component can read it. */
export function useWorkspaceDiscussions() {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()
	const { data: discussions = [], isLoading } = useListSources({ workspaceId })

	return { discussions, isLoading }
}
