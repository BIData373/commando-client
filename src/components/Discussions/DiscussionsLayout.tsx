import styled from "@emotion/styled"
import { useNavigate } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { TEST_IDS } from "../../consts/test-ids"
import { DiscussionsView } from "../../routes/workspace/$urlName/discussions"
import { CreateButton } from "../shared/CreateButton"
import { ViewToggle, type ViewToggleOption } from "../shared/ViewToggle"
import { CalendarView } from "./Calendar/CalendarView"
import { DiscussionsCardsContent } from "./DiscussionsCardsContent"

const VIEW_OPTIONS: ViewToggleOption<DiscussionsView>[] = [
	{
		value: DiscussionsView.CARDS,
		label: "כרטיסיות",
		testId: TEST_IDS.discussions.viewToggleCards,
	},
	{
		value: DiscussionsView.CALENDAR,
		label: "לוח שנה",
		testId: TEST_IDS.discussions.viewToggleCalendar,
	},
]

interface DiscussionsLayoutProps {
	view: DiscussionsView
	onViewChange: (view: DiscussionsView) => void
}

export function DiscussionsLayout({
	view,
	onViewChange,
}: DiscussionsLayoutProps) {
	const {
		workspace: { permissionType, urlName },
	} = useWorkspace()
	const isManager = permissionType === PermissionType.MANAGER
	const navigate = useNavigate()

	function handleCreate() {
		navigate({
			to: "/workspace/$urlName/discussions/new",
			params: { urlName },
			search: (prev) => prev,
		})
	}

	function handleOpen(discussionId: number) {
		navigate({
			to: "/workspace/$urlName/discussions/$discussionId",
			params: { urlName, discussionId: String(discussionId) },
			search: (prev) => prev,
		})
	}

	return (
		<Root data-testid={TEST_IDS.discussions.page}>
			<Header>
				<ViewToggle
					options={VIEW_OPTIONS}
					view={view}
					onViewChange={onViewChange}
				/>
				{isManager && (
					<CreateButton
						data-testid={TEST_IDS.discussions.createButton}
						label="צור דיון"
						onClick={handleCreate}
					/>
				)}
			</Header>

			{view === DiscussionsView.CALENDAR ? (
				<CalendarView onDiscussionOpen={handleOpen} />
			) : (
				<DiscussionsCardsContent onCreate={handleCreate} onOpen={handleOpen} />
			)}
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  padding-block: 24px;
  box-sizing: border-box;
  overflow: hidden;
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`
