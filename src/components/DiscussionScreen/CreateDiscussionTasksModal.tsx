import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { map } from "lodash"
import { type ReactElement, useEffect, useState } from "react"
import {
	ExtractionStatus,
	type SourceWithTasksDto,
	TaskCreationType,
} from "src/api/model"
import {
	getGetSourceQueryKey,
	getListSourcesQueryKey,
} from "src/api/source/source"
import { useDeleteTask } from "src/api/task/task"
import { TEST_IDS } from "src/consts/test-ids"
import {
	CANCEL_LABEL,
	CREATE_TASKS_LABEL,
	EXTRACTION_ALERT_COPY,
	LEAVE_WITHOUT_SAVING,
	SAVE_LABEL,
	TASKS_CREATED_MESSAGE,
} from "src/functions/discussion-screen-utils"
import { useDiscussionTaskExtraction } from "src/hooks/useDiscussionTaskExtraction"
import { useSaveTasks } from "src/hooks/useSaveTasks"
import { invalidateQueries } from "src/query-client"
import AIExtractionAlert from "../CreateTasksFromDiscussion/AIExtractionAlert"
import CreateTasksTable from "../CreateTasksFromDiscussion/CreateTasksTable"
import { ExtractionLoader } from "../CreateTasksFromDiscussion/ExtractionLoader"
import type { NewTaskRow } from "../CreateTasksFromDiscussion/TasksColumns"
import {
	TasksTableBackButton,
	TasksTableFooter,
} from "../CreateTasksFromDiscussion/TasksTableFooter"
import { formatDiscussionDate } from "../Discussions/filter-discussions"
import { ConfirmPopover } from "../shared/ConfirmPopover"
import EllipsisTooltip from "../shared/EllipsisTooltip"
import { ModalContent } from "../shared/ModalContent"
import { PrimaryButton } from "../shared/PrimaryButton"
import { Dialog } from "../ui/dialog"

interface CreateDiscussionTasksModalProps {
	source: SourceWithTasksDto
	/** Given, the modal opens extracting tasks from it into the discussion. */
	extractionFile?: File
	onClose(): void
}

function resolveCreationType({ taskId, touched }: NewTaskRow) {
	if (taskId === undefined) {
		return TaskCreationType.HUMAN
	}

	return touched ? TaskCreationType.AI_HUMAN : TaskCreationType.AI
}

/**
 * Step 2 of "create tasks from a discussion", for a discussion that already exists.
 * Opened for a discussion an earlier extraction left as a draft, it picks that extraction up.
 */
export function CreateDiscussionTasksModal({
	source,
	extractionFile,
	onClose,
}: CreateDiscussionTasksModalProps) {
	const { id: sourceId, workspaceId } = source
	const extraction = useDiscussionTaskExtraction(source)
	const [filledCount, setFilledCount] = useState(0)
	const [isAlertDismissed, alertHandlers] = useDisclosure(false)
	const [isLeaveConfirmOpen, leaveConfirmHandlers] = useDisclosure(false)
	const [isClosing, closingHandlers] = useDisclosure(false)

	const { saveTasks, isPending } = useSaveTasks(
		workspaceId,
		handleSaved,
		TASKS_CREATED_MESSAGE,
	)
	const { mutate: deleteTask } = useDeleteTask({
		mutation: { meta: { toast: { error: true } } },
	})

	const isExtractionFlow = extraction.attachmentId !== undefined

	// biome-ignore lint/correctness/useExhaustiveDependencies: extraction starts once, for the file the modal opened with
	useEffect(() => {
		if (extractionFile) {
			extraction.start(extractionFile)
		}
	}, [extractionFile])

	function handleSaved() {
		invalidateQueries([
			getGetSourceQueryKey({ id: sourceId }),
			getListSourcesQueryKey({ workspaceId }),
		])
		onClose()
	}

	// Saved while the discussion is still a draft, so publishing announces them with their final assignees
	async function handleSave(rows: NewTaskRow[]) {
		await saveTasks(
			rows.map((row) => ({
				taskId: row.taskId,
				title: row.title,
				deadlineType: row.deadlineType,
				dueDate: row.dueDate,
				notes: row.notes || undefined,
				flagged: row.flagged,
				tags: row.tags,
				workspaceId,
				sourceId,
				groupKey: row.rowKey,
				creationType: resolveCreationType(row),
				assignees: row.assigneeIds.map((assigneeId) => ({
					id: assigneeId,
					description: row.assigneeDetails[assigneeId] || undefined,
				})),
			})),
		)

		await extraction.publish()
	}

	// Removed rows the AI already created are deleted on the spot
	function handleDeleteRow({ taskId }: NewTaskRow) {
		if (taskId !== undefined) {
			deleteTask({ pathParams: { id: taskId } })
		}
	}

	async function closeAndDiscard() {
		closingHandlers.open()
		await extraction.discard()
		onClose()
	}

	// Nothing to lose while extracting or with an empty table, so no question is asked
	function handleCancel() {
		if (extraction.isStarting || filledCount === 0) {
			closeAndDiscard()
			return
		}

		leaveConfirmHandlers.open()
	}

	function handleOpenChange(open: boolean) {
		if (!open && !isClosing) {
			handleCancel()
		}
	}

	function handleRetryStart() {
		alertHandlers.close()
		extraction.retryStart()
	}

	function renderBackWithConfirm(button: ReactElement) {
		return (
			<ConfirmPopover
				testId={TEST_IDS.discussionScreen.leaveConfirm}
				trigger={button}
				open={isLeaveConfirmOpen}
				onOpenChange={leaveConfirmHandlers.set}
				onConfirm={closeAndDiscard}
				openManually
				title={LEAVE_WITHOUT_SAVING.title}
				description={LEAVE_WITHOUT_SAVING.text}
				confirmLabel={LEAVE_WITHOUT_SAVING.confirm}
				cancelLabel={LEAVE_WITHOUT_SAVING.cancel}
				side="top"
				align="end"
			/>
		)
	}

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<Panel data-testid={TEST_IDS.discussionScreen.createTasksModal}>
				<Body>
					<Header>
						<Title>{CREATE_TASKS_LABEL}</Title>
						<DiscussionInfo>
							<DiscussionName tooltip={source.name} dir="auto">
								{source.name}
							</DiscussionName>
							<DiscussionDate>{formatDiscussionDate(source)}</DiscussionDate>
						</DiscussionInfo>
					</Header>

					{extraction.isStarting || isClosing ? (
						<ExtractingPane>
							<ExtractionLoader />
							<TasksTableFooter>
								<PrimaryButton title={SAVE_LABEL} width={123} disabled />
								<TasksTableBackButton
									data-testid={TEST_IDS.discussionScreen.createTasksCancel}
									onClick={handleCancel}
									disabled={isClosing}
								>
									{CANCEL_LABEL}
								</TasksTableBackButton>
							</TasksTableFooter>
						</ExtractingPane>
					) : (
						<CreateTasksTable
							// Remounts to follow the extraction once one has started
							key={extraction.attachmentId ?? "manual"}
							sourceId={isExtractionFlow ? sourceId : undefined}
							extractionAttachmentId={extraction.attachmentId}
							alertCopy={EXTRACTION_ALERT_COPY}
							canGoBackWhileExtracting
							sourceTags={map(source.tags, "name")}
							isLoading={isPending}
							backLabel={CANCEL_LABEL}
							onBack={handleCancel}
							onSave={handleSave}
							onDeleteRow={handleDeleteRow}
							onFilledCountChange={setFilledCount}
							renderBack={renderBackWithConfirm}
							topSlot={
								extraction.hasStartFailed &&
								!isAlertDismissed && (
									<AIExtractionAlert
										status={ExtractionStatus.BACKEND_ERROR}
										count={0}
										onRetry={handleRetryStart}
										onDismiss={alertHandlers.open}
										copy={EXTRACTION_ALERT_COPY}
									/>
								)
							}
						/>
					)}
				</Body>
			</Panel>
		</Dialog>
	)
}

const Panel = styled(ModalContent)`
  width: 100%;
  max-width: min(1585px, 95vw);
  height: min(796px, calc(100vh - 48px));
  overflow: hidden;
  border-color: var(--card-border);
  box-shadow: var(--card-shadow);
`

const Body = styled.div`
  direction: ltr;
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 0;
  flex: 1;
  padding-inline: 48px;
  padding-block-end: 36px;
`

const Header = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
`

const Title = styled.h1`
  margin: 0;
  font-weight: 500;
  font-size: var(--fs-heading-h1);
  line-height: 50px;
  color: var(--foreground);
`

const DiscussionInfo = styled.div`
  direction: rtl;
  display: flex;
  align-items: baseline;
  gap: 8px;
  max-width: 100%;
  white-space: nowrap;
`

const DiscussionName = styled(EllipsisTooltip)`
  font-size: var(--fs-xl);
  line-height: 28px;
  color: var(--foreground);
`

const DiscussionDate = styled.span`
  flex-shrink: 0;
  font-size: var(--fs-base);
  line-height: 24px;
  color: var(--foreground);
`

const ExtractingPane = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
`
