import styled from "@emotion/styled"
import {
	DeadlineType,
	type TaskRowDto,
	type TaskRowWithWorkspaceDto,
} from "src/api/model"
import { AssigneeAvatar } from "src/components/shared/AssigneeAvatar"
import DeadlineTag, { DEADLINE_LABELS } from "src/components/shared/DeadlineTag"
import FlagIcon from "src/components/shared/FlagIcon"
import HighlightMatch from "src/components/shared/HighlightMatch"
import { StatusTag } from "src/components/shared/StatusTag"
import { TEST_IDS } from "src/consts/test-ids"
import { formatDateShort } from "src/functions/date-utils"
import { getStatusTimeLabel } from "src/functions/status-time"
import { useOpenTask } from "src/hooks/useOpenTask"
import { useTasksFilters } from "src/providers/TasksFiltersProvider"
import { COLUMN_LABELS } from "src/utils/task-table-utils"

const TASK_PATHS = {
	workspace: "/workspace/$urlName/tasks/$taskId",
	personal: "/personal/tasks/$taskId",
} as const

interface WorkspaceTaskCardProps {
	type: "workspace"
	task: TaskRowDto
}

interface PersonalTaskCardProps {
	type: "personal"
	task: TaskRowWithWorkspaceDto
}

type MobileTaskCardProps = WorkspaceTaskCardProps | PersonalTaskCardProps

export default function MobileTaskCard({ type, task }: MobileTaskCardProps) {
	const { searchQuery } = useTasksFilters()
	const { openTask } = useOpenTask(TASK_PATHS[type])
	const {
		title,
		description,
		status,
		statusUpdatedAt,
		dueDate,
		deadlineType,
		assignee,
		otherAssignees,
		flagged,
	} = task
	const workspaceTitle = type === "personal" ? task.workspace.title : undefined
	const extraCount = otherAssignees.length

	function handleClick() {
		openTask(task.id)
	}

	return (
		<CardRoot
			data-testid={TEST_IDS.mobile.taskCard}
			data-entity-id={task.rowKey}
			onClick={handleClick}
		>
			<TopRow>
				<DateInfo>
					{dueDate && <DateValue>{formatDateShort(dueDate)}</DateValue>}
					{deadlineType === DeadlineType.DATE ? (
						dueDate && <DateLabel>תג"ב:</DateLabel>
					) : (
						<DeadlineTag $type={deadlineType}>
							{DEADLINE_LABELS[deadlineType]}
						</DeadlineTag>
					)}
				</DateInfo>
				<StatusTag
					status={status}
					timeTooltip={getStatusTimeLabel(status, statusUpdatedAt)}
				/>
			</TopRow>

			<TextBlock>
				<TaskText dir="auto">
					{flagged && (
						<InlineFlag size={16} data-testid={TEST_IDS.mobile.taskFlag} />
					)}
					<TitleSpan>
						<HighlightMatch text={title} query={searchQuery} variant="mark" />
					</TitleSpan>
					{description && (
						<>
							{" - "}
							<DescriptionSpan>
								<HighlightMatch
									text={description}
									query={searchQuery}
									variant="mark"
								/>
							</DescriptionSpan>
						</>
					)}
				</TaskText>

				{(assignee || workspaceTitle) && <Divider />}

				{assignee && (
					<InfoRow>
						{extraCount > 0 && <ExtraBadge>+{extraCount}</ExtraBadge>}
						<AssigneeName>{assignee.name}</AssigneeName>
						<AssigneeAvatar assignee={assignee} size={28} />
						<InfoLabel>אחראי:</InfoLabel>
					</InfoRow>
				)}

				{workspaceTitle && (
					<InfoRow>
						<WorkspaceName>{workspaceTitle}</WorkspaceName>
						<WorkspaceLabel>{COLUMN_LABELS.workspace}:</WorkspaceLabel>
					</InfoRow>
				)}
			</TextBlock>
		</CardRoot>
	)
}

const CardRoot = styled.div`
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding: 8px 12px;
	border-radius: 8px;
	background: var(--background);
`

const TopRow = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	align-self: stretch;
	align-items: flex-end;
`

const DateInfo = styled.div`
	display: flex;
	align-items: center;
	gap: 4px;
`

const DateLabel = styled.span`
	direction: rtl;
	font-size: var(--fs-btn);
	font-weight: 400;
	line-height: 22px;
	color: var(--text-color-400);
`

const DateValue = styled.span`
	font-size: var(--fs-btn);
	font-weight: 400;
	line-height: 22px;
	color: var(--text-color);
`

const TextBlock = styled.div`
	display: flex;
	flex-direction: column;
	gap: 4px;
	align-items: flex-end;
	align-self: stretch;
	overflow: hidden;
`

const TaskText = styled.p`
	direction: rtl;
	margin: 0;
	font-size: var(--fs-lg);
	line-height: 22px;
	color: var(--text-color-2);
	text-align: start;
	overflow: hidden;
	word-break: break-word;
`

const TitleSpan = styled.span`
	font-weight: 400;
`

const DescriptionSpan = styled.span`
	font-weight: 300;
`

const Divider = styled.hr`
	width: 100%;
	margin: 0;
	border: none;
	border-top: 1px solid var(--line);
`

const InfoRow = styled.div`
	display: flex;
	align-items: center;
	gap: 4px;
	max-width: 100%;
	overflow: hidden;
`

const InfoLabel = styled.span`
	direction: rtl;
	font-size: var(--fs-btn);
	font-weight: 400;
	color: var(--text-color-400);
	white-space: nowrap;
`

const AssigneeName = styled.span`
	direction: rtl;
	font-size: var(--fs-btn);
	font-weight: 400;
	color: var(--Colors-Neutral-Bg-colorBgSolidHover);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
`

const WorkspaceLabel = styled.span`
	direction: rtl;
	font-size: var(--fs-lg);
	font-weight: 400;
	line-height: 24px;
	color: var(--text-color-400);
	white-space: nowrap;
`

const WorkspaceName = styled.span`
	direction: rtl;
	font-size: var(--fs-lg);
	font-weight: 400;
	line-height: 22px;
	color: var(--text-color-2);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
`

const ExtraBadge = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	border-radius: 24px;
	background: var(--chip-bg);
	font-size: var(--fs-sm);
	color: var(--sea-ink);
`

const InlineFlag = styled(FlagIcon)`
	display: inline;
	vertical-align: middle;
	margin-inline-end: 4px;
`
