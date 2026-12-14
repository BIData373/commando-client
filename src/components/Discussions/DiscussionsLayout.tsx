import styled from "@emotion/styled"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { PermissionType } from "src/api/model"
import { DiscussionView } from "src/api/model/discussion-view"
import { useUserView } from "src/providers/UserViewProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { DEFAULT_DISCUSSIONS_VIEW } from "src/routes/workspace/$urlName/discussions"
import { TEST_IDS } from "../../consts/test-ids"
import { CreateButton } from "../shared/CreateButton"
import { ViewToggle, type ViewToggleOption } from "../shared/ViewToggle"
import { CalendarView } from "./Calendar/CalendarView"
import { DiscussionsCardsContent } from "./DiscussionsCardsContent"

const VIEW_OPTIONS: ViewToggleOption<DiscussionView>[] = [
	{
		value: DiscussionView.CARDS,
		label: "כרטיסיות",
		testId: TEST_IDS.discussions.viewToggleCards,
	},
	{
		value: DiscussionView.CALENDAR,
		label: "לוח שנה",
		testId: TEST_IDS.discussions.viewToggleCalendar,
	},
]

interface DiscussionsLayoutProps {
	view: DiscussionView
}

export function DiscussionsLayout({ view }: DiscussionsLayoutProps) {
	const {
		workspace: { permissionType, urlName },
	} = useWorkspace()
	const isManager = permissionType === PermissionType.MANAGER
	const navigate = useNavigate()
	const { view: userView, updateView } = useUserView()
	// Shared between the cards and calendar views so switching keeps the query
	const [search, setSearch] = useState("")

	function handleViewChange(newView: DiscussionView) {
		updateView({
			...userView,
			discussions: {
				...(userView.discussions ?? DEFAULT_DISCUSSIONS_VIEW),
				view: newView,
			},
		})
		navigate({
			to: "/workspace/$urlName/discussions",
			params: { urlName },
			search: { view: newView },
		})
	}

	function handleCreate() {
		navigate({
			to: "/workspace/$urlName/discussions/new",
			params: { urlName },
			search: (prev) => prev,
		})
	}

	return (
		<Root data-testid={TEST_IDS.discussions.page}>
			<Header>
				<ViewToggle
					options={VIEW_OPTIONS}
					view={view}
					onViewChange={handleViewChange}
				/>
				{isManager && (
					<CreateButton
						data-testid={TEST_IDS.discussions.createButton}
						label="צור דיון"
						onClick={handleCreate}
					/>
				)}
			</Header>

			{view === DiscussionView.CALENDAR ? (
				<CalendarView search={search} onSearch={setSearch} />
			) : (
				<DiscussionsCardsContent
					search={search}
					onSearch={setSearch}
					onCreate={handleCreate}
				/>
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
