import { css, type SerializedStyles } from "@emotion/react"
import styled from "@emotion/styled"
import type { AssigneeStatusDto } from "src/api/model"
import { useListWorkspaceStatuses } from "src/api/workspace-status/workspace-status"
import { TEST_IDS } from "src/consts/test-ids"
import { useIsMobile } from "src/hooks/use-mobile"
import { useCurrentUser } from "src/hooks/useCurrentUser"
import { useUpdateTaskStatus } from "src/hooks/useUpdateTaskStatus"
import { AssigneeAvatar } from "../shared/AssigneeAvatar"
import { AssigneeDetailPopover } from "../shared/AssigneeDetailPopover"
import { StatusDropdown } from "../Tasks/StatusDropdown"

enum CardVariant {
	Default = "default",
	CurrentUserMobile = "currentUserMobile",
	OtherUserMobile = "otherUserMobile",
}

interface AssigneeContainerProps {
	taskId: number
	workspaceId: number
	isAdmin: boolean
	assignee: AssigneeStatusDto
}

export const AssigneeContainer = ({
	taskId,
	workspaceId,
	assignee: {
		assignee,
		status,
		statusUpdatedAt,
		description,
		editable,
		personalArchivedAt,
		workspaceArchivedAt,
	},
	isAdmin,
}: AssigneeContainerProps) => {
	const currentUser = useCurrentUser()

	const isMobile = useIsMobile()

	const { data: statuses = [] } = useListWorkspaceStatuses({ workspaceId })

	const handleUpdateAssigneeStatus = useUpdateTaskStatus({ notify: true })

	const isCurrentUserTask = assignee.users.some(
		({ user: { upn } }) => upn === currentUser.upn,
	)

	const taskVariant = isMobile
		? isCurrentUserTask
			? CardVariant.CurrentUserMobile
			: CardVariant.OtherUserMobile
		: CardVariant.Default

	return (
		<AssigneeRowContainer
			data-testid={TEST_IDS.taskDetail.assignee}
			data-entity-id={assignee.id}
			$enabled={editable && !isAdmin}
			$isMobile={isMobile}
			$isCurrentUserTask={isCurrentUserTask}
			$variant={taskVariant}
		>
			<AssigneeInfoBlock>
				<AssigneeDetailPopover assignee={assignee}>
					<AssigneeAvatar
						assignee={assignee}
						cursor
						size={isMobile ? 24 : 32}
					/>
				</AssigneeDetailPopover>
				<AssigneeRoleText title={assignee.name}>
					{assignee.name}
				</AssigneeRoleText>
			</AssigneeInfoBlock>

			<StatusBlock>
				{status && (
					<StatusDropdown
						fullWidth={taskVariant === CardVariant.CurrentUserMobile}
						status={status}
						statusUpdatedAt={statusUpdatedAt}
						statuses={statuses}
						taskId={taskId}
						assigneeId={assignee.id}
						editable={editable}
						isPersonalArchived={!!personalArchivedAt}
						isWorkspaceArchived={!!workspaceArchivedAt}
						onUpdate={handleUpdateAssigneeStatus}
					/>
				)}
			</StatusBlock>

			{description && <DescriptionText>{description}</DescriptionText>}
		</AssigneeRowContainer>
	)
}

const cardVariants: Record<CardVariant, SerializedStyles> = {
	[CardVariant.Default]: css`
		--container-flex-direction: row;
		--container-align-items: center;
		--container-gap: 24px;
		--container-border: 0.8px solid var(--line);

		--status-block-order: 0;
		--status-block-width: auto;

		--assignee-role-font-size: var(--fs-btn);
		--assignee-role-font-weight: 400;
		--assignee-role-color: var(--text-color-2);

		--description-font-size: 13px;
		--description-color: var(--text-color-2);
	`,
	[CardVariant.CurrentUserMobile]: css`
		--container-flex-direction: column;
		--container-align-items: flex-start;
		--container-gap: 8px;
		--container-border: 0.8px solid var(--line);

		--status-block-order: 1;
		--status-block-width: 100%;

		--assignee-role-font-size: var(--fs-btn);
		--assignee-role-font-weight: 500;
		--assignee-role-color: var(--text-color-2);

		--description-font-size: var(--fs-base);
		--description-color: var(--text-color-2);
	`,
	[CardVariant.OtherUserMobile]: css`
		--container-flex-direction: column;
		--container-align-items: flex-start;
		--container-gap: 8px;
		--container-border: none;

		--status-block-order: 1;
		--status-block-width: auto;

		--assignee-role-font-size: var(--fs-base);
		--assignee-role-font-weight: 500;
		--assignee-role-color: var(--text-color);

		--description-font-size: var(--fs-base);
		--description-color: var(--text-color);
	`,
}

const AssigneeRowContainer = styled.div<{
	$variant: CardVariant
	$enabled?: boolean
	$isMobile?: boolean
	$isCurrentUserTask?: boolean
}>`
  ${({ $variant }) => cardVariants[$variant]}

  display: flex;
  flex-direction: var(--container-flex-direction);
  align-items: var(--container-align-items);
  justify-content: flex-start;
  gap: var(--container-gap);
  padding: 7px 12px;
  background: ${({ $enabled, $isMobile, $isCurrentUserTask }) =>
		($isMobile ? $isCurrentUserTask : $enabled)
			? "var(--background)"
			: "var(--background-area)"};
  border: var(--container-border);
  border-radius: 8px;
  width: 100%;
`

const AssigneeInfoBlock = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  justify-content: flex-start;
  width: 161px;
`

const StatusBlock = styled.div`
  order: var(--status-block-order);
  flex-shrink: 0;
  width: var(--status-block-width);
`

const AssigneeRoleText = styled.span`
  font-size: var(--assignee-role-font-size);
  font-weight: var(--assignee-role-font-weight);
  line-height: 22px;
  color: var(--assignee-role-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const DescriptionText = styled.span`
  font-size: var(--description-font-size);
  font-weight: 400;
  line-height: 20px;
  color: var(--description-color);
  flex: 1;
  min-width: 0;
  max-height: 3lh;
  overflow-y: auto;
  direction: rtl;
  word-break: break-word;
`
