import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { map } from "lodash"
import { useEffect, useState } from "react"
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
} from "src/functions/discussion-page-utils"
import { useDiscussionTaskExtraction } from "src/hooks/useDiscussionTaskExtraction"
import { useSaveTasks } from "src/hooks/useSaveTasks"
import { invalidateQueries } from "src/query-client"
import AIExtractionAlert from "../CreateTasksFromDiscussion/AIExtractionAlert"
import { ExtractionLoader } from "../CreateTasksFromDiscussion/ExtractionLoader"
import ExtractionTasksTable from "../CreateTasksFromDiscussion/ExtractionTasksTable"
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
 * An extraction started here leaves its tasks as drafts: saving publishes the ones kept, leaving
 * without saving deletes them all.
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
		undefined,
		TASKS_CREATED_MESSAGE,
	)
	const { mutate: deleteTask } = useDeleteTask({
		mutation: { meta: { toast: { error: true } } },
	})

	const extractionTarget =
		extraction.attachmentId === undefined
			? undefined
			: { sourceId, attachmentId: extraction.attachmentId }

	// biome-ignore lint/correctness/useExhaustiveDependencies: extraction starts once, for the file the modal opened with
	useEffect(() => {
		if (extractionFile) {
			extraction.start(extractionFile)
		}
	}, [extractionFile])

	// Saved while they are still drafts, so publishing announces them with their final assignees
	async function handleSave(rows: NewTaskRow[]) {
		const tasks = rows.map((row) => ({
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
			...(extraction.attachmentId !== undefined &&
				row.taskId === undefined && {
					draft: true,
					sourceAttachmentId: extraction.attachmentId,
				}),
			creationType: resolveCreationType(row),
			assignees: row.assigneeIds.map((assigneeId) => ({
				id: assigneeId,
				description: row.assigneeDetails[assigneeId] || undefined,
			})),
		}))

		const taskIds = await saveTasks(tasks)
		if (!taskIds) {
			return
		}

		const isPublished = await extraction.publish(taskIds)
		if (!isPublished) {
			return
		}

		invalidateQueries([
			getGetSourceQueryKey({ id: sourceId }),
			getListSourcesQueryKey({ workspaceId }),
		])
		onClose()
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
		if (!(open || isClosing)) {
			handleCancel()
		}
	}

	function handleRetryStart() {
		alertHandlers.close()
		extraction.retryStart()
	}

	const backButton = (
		<ConfirmPopover
			testId={TEST_IDS.discussionPage.leaveConfirm}
			trigger={
				<TasksTableBackButton
					data-testid={TEST_IDS.discussion.back}
					onClick={handleCancel}
				>
					{CANCEL_LABEL}
				</TasksTableBackButton>
			}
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

	const startFailedAlert = extraction.hasStartFailed && !isAlertDismissed && (
		<AIExtractionAlert
			status={ExtractionStatus.BACKEND_ERROR}
			count={0}
			onRetry={handleRetryStart}
			onDismiss={alertHandlers.open}
			copy={EXTRACTION_ALERT_COPY}
		/>
	)

	const sourceTags = map(source.tags, "name")

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<Panel data-testid={TEST_IDS.discussionPage.createTasksModal}>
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
									data-testid={TEST_IDS.discussionPage.createTasksCancel}
									onClick={handleCancel}
									disabled={isClosing}
								>
									{CANCEL_LABEL}
								</TasksTableBackButton>
							</TasksTableFooter>
						</ExtractingPane>
					) : (
						<ExtractionTasksTable
							// Remounts to follow the extraction once one has started
							key={extraction.attachmentId ?? "manual"}
							extraction={extractionTarget}
							alertCopy={EXTRACTION_ALERT_COPY}
							canGoBackWhileExtracting
							sourceTags={sourceTags}
							isLoading={isPending}
							backButton={backButton}
							onSave={handleSave}
							onDeleteRow={handleDeleteRow}
							onFilledCountChange={setFilledCount}
							topSlot={startFailedAlert}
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
