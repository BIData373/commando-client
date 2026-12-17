import styled from "@emotion/styled"
import { createLink, useMatches } from "@tanstack/react-router"
import { map, sum } from "lodash"
import { Pencil } from "lucide-react"
import { PermissionType } from "src/api/model"
import { useGetSource } from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import {
	EDIT_DISCUSSION_DETAILS_LABEL,
	formatTasksTotal,
} from "src/functions/discussion-page-utils"
import { mapTasksCounts } from "src/functions/status-counts"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { DiscussionActionsMenu } from "../Discussions/DiscussionActionsMenu"
import { formatDiscussionDate } from "../Discussions/filter-discussions"
import EllipsisTooltip from "../shared/EllipsisTooltip"
import { TagsRow } from "../shared/TagsRow"
import { TaskStatusSummary } from "../shared/TaskStatusSummary"
import { DiscussionBackButton } from "./DiscussionBackButton"

interface DiscussionHeaderProps {
	sourceId: number
	onBack(): void
	onDeleted(): void
}

export function DiscussionHeader({
	sourceId,
	onBack,
	onDeleted,
}: DiscussionHeaderProps) {
	const {
		workspace: { urlName, permissionType },
	} = useWorkspace()
	const { data: source } = useGetSource({ id: sourceId })
	// The edit modal is a child route of each tab, so it opens over whichever tab is showing
	const isDocumentsTab = useMatches({
		select: (matches) =>
			matches.some(
				({ routeId }) =>
					routeId === "/workspace/$urlName/discussions/$discussionId/documents",
			),
	})

	if (!source) {
		return null
	}

	const canManage = permissionType === PermissionType.MANAGER
	// Counted per task, archived included, the same numbers as the discussion card
	const statusCounts = mapTasksCounts(source.taskCounts)
	const totalTasks = sum(map(statusCounts, "count"))
	const hasTags = source.tags.length > 0
	const date = formatDiscussionDate(source)

	return (
		<Root>
			<DiscussionBackButton onClick={onBack} />

			<TitleRow>
				<Title>
					<Name data-testid={TEST_IDS.discussionPage.name}>
						<EllipsisTooltip tooltip={source.name} dir="auto">
							{source.name}
						</EllipsisTooltip>
					</Name>
					{date && (
						<DateLabel data-testid={TEST_IDS.discussionPage.date}>
							{date}
						</DateLabel>
					)}
				</Title>

				{canManage && (
					<Actions>
						<EditLink
							data-testid={TEST_IDS.discussionPage.editDetails}
							to={
								isDocumentsTab
									? "/workspace/$urlName/discussions/$discussionId/documents/edit"
									: "/workspace/$urlName/discussions/$discussionId/tasks/edit"
							}
							params={{ urlName, discussionId: String(source.id) }}
						>
							<Pencil size={16} />
							{EDIT_DISCUSSION_DETAILS_LABEL}
						</EditLink>
						<DiscussionActionsMenu
							sourceId={source.id}
							hasDocuments={source.attachments.length > 0}
							onDeleted={onDeleted}
						/>
					</Actions>
				)}
			</TitleRow>

			{(hasTags || totalTasks > 0) && (
				<MetaRow>
					{hasTags && (
						<div data-testid={TEST_IDS.discussionPage.tags}>
							<TagsRow allTags={source.tags} />
						</div>
					)}
					{hasTags && totalTasks > 0 && <Separator />}
					{totalTasks > 0 && (
						<Kpi data-testid={TEST_IDS.discussionPage.statusSummary}>
							<KpiTotal>{formatTasksTotal(totalTasks)}</KpiTotal>
							<TaskStatusSummary statusCounts={statusCounts} />
						</Kpi>
					)}
				</MetaRow>
			)}
		</Root>
	)
}

const Root = styled.header`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`

const Title = styled.div`
  display: flex;
  align-items: baseline;
  gap: 16px;
  min-width: 0;
`

const Name = styled.h1`
  margin: 0;
  font-size: var(--fs-heading-2);
  font-weight: 600;
  color: var(--text-color-2);
  min-width: 0;
`

const DateLabel = styled.span`
  font-size: var(--fs-lg);
  color: var(--text-color);
  white-space: nowrap;
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`

const EditAnchor = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding-inline: 12px;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  background: var(--background);
  color: var(--text-color-2);
  font-size: var(--fs-btn);
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;

  &:hover {
    background: var(--button-hover);
  }
`

const EditLink = createLink(EditAnchor)

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`

const Separator = styled.span`
  width: 1px;
  height: 16px;
  background: var(--line);
`

const Kpi = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`

const KpiTotal = styled.span`
  font-size: var(--fs-btn);
  font-weight: 600;
  color: var(--text-color-2);
  white-space: nowrap;
`
