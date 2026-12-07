import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { useState } from "react"
import { PermissionType } from "src/api/model"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { TEST_IDS } from "../../consts/test-ids"
import { DiscussionsView } from "../../routes/workspace/$urlName/discussions"
import { CreateButton } from "../shared/CreateButton"
import { ViewToggle, type ViewToggleOption } from "../shared/ViewToggle"
import { CalendarView } from "./Calendar/CalendarView"
import { DiscussionDetailsModal } from "./DiscussionDetailsModal"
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
		workspace: { permissionType },
	} = useWorkspace()
	const isManager = permissionType === PermissionType.MANAGER
	const [isModalOpen, modalHandlers] = useDisclosure(false)
	// Set when editing an existing discussion, undefined when creating
	const [editSourceId, setEditSourceId] = useState<number>()

	function handleCreate() {
		setEditSourceId(undefined)
		modalHandlers.open()
	}

	function handleEdit(sourceId: number) {
		if (!isManager) return
		setEditSourceId(sourceId)
		modalHandlers.open()
	}

	function handleCreated(_sourceId: number) {
		// TODO: navigate to the discussion screen once its route exists.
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
				<CalendarView onDiscussionOpen={handleEdit} />
			) : (
				<DiscussionsCardsContent onCreate={handleCreate} />
			)}

			{isModalOpen && (
				<DiscussionDetailsModal
					sourceId={editSourceId}
					onClose={modalHandlers.close}
					onCreated={handleCreated}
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
