import styled from "@emotion/styled"
import { useNavigate } from "@tanstack/react-router"
import { ChevronLeft } from "lucide-react"
import type { DeadlineType, WorkspaceStatusType } from "src/api/model"
import type { QuickFilter } from "src/api/model/quick-filter"
import { TEST_IDS } from "src/consts/test-ids"
import { useUserView } from "src/providers/UserViewProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"

interface IViewInstruction {
	quickFilter?: QuickFilter
	statusFilter?: WorkspaceStatusType
	deadlineTypeFilter?: DeadlineType
}

export const ViewMoreInstructions = ({
	quickFilter,
	statusFilter,
	deadlineTypeFilter,
}: IViewInstruction) => {
	const {
		workspace: { urlName },
	} = useWorkspace()
	const { view } = useUserView()

	const navigate = useNavigate()

	function handleViewMore() {
		navigate({
			to: "/workspace/$urlName/tasks",
			params: { urlName },
			search: {
				quickFilter: quickFilter ? [quickFilter] : [],
				statusFilter,
				deadlineTypeFilter,
				assigneeFilter: view.dashboard.assigneeFilter,
			},
			state: { fromViewMore: true },
		})
	}

	return (
		<ViewMoreButton
			data-testid={TEST_IDS.dashboard.viewMore}
			onClick={handleViewMore}
		>
			פרטים נוספים
			<ChevronLeft size={16} />
		</ViewMoreButton>
	)
}

const ViewMoreButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 15px;
  font-size: var(--fs-btn);
  color: var(--foreground);
  border: none;
  cursor: pointer;
  border-radius: 6px;
  align-self: flex-start;

  background: rgba(0, 0, 0, 0.04);

  :hover {
	background: var(--button-hover);
  }

  :active {
	background: var(--button-active);
  }
`
