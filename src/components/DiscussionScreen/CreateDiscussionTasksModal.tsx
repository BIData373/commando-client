import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { map } from "lodash"
import { type ReactElement, useEffect, useState } from "react"
import { type SourceWithTasksDto, TaskCreationType } from "src/api/model"
import {
	getGetSourceQueryKey,
	getListSourcesQueryKey,
} from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import {
	CANCEL_LABEL,
	CREATE_TASKS_LABEL,
	EXTRACTION_ALERT_COPY,
	LEAVE_WITHOUT_SAVING,
	SAVE_LABEL,
	TASKS_CREATED_MESSAGE,
} from "src/functions/discussion-screen-utils"
import { useMockTaskExtraction } from "src/hooks/useMockTaskExtraction"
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
import { ModalContent } from "../shared/ModalContent"
import { PrimaryButton } from "../shared/PrimaryButton"
import { Dialog } from "../ui/dialog"

interface CreateDiscussionTasksModalProps {
	source: SourceWithTasksDto
	/** Given, the modal opens extracting tasks from it; the file itself is never kept. */
	extractionFile?: File
	onClose(): void
}

function resolveCreationType({ creationType, touched }: NewTaskRow) {
	if (creationType !== TaskCreationType.AI) {
		return TaskCreationType.HUMAN
	}

	return touched ? TaskCreationType.AI_HUMAN : TaskCreationType.AI
}

/** Step 2 of "create tasks from a discussion", for a discussion that already exists. */
export function CreateDiscussionTasksModal({
	source,
	extractionFile,
	onClose,
}: CreateDiscussionTasksModalProps) {
	const { id: sourceId, workspaceId } = source
	const extraction = useMockTaskExtraction(workspaceId)
	const [filledCount, setFilledCount] = useState(0)
	const [isAlertDismissed, alertHandlers] = useDisclosure(false)
	const [isLeaveConfirmOpen, leaveConfirmHandlers] = useDisclosure(false)

	const { saveTasks, isPending } = useSaveTasks(
		workspaceId,
		handleSaved,
		TASKS_CREATED_MESSAGE,
	)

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

	function handleSave(rows: NewTaskRow[]) {
		saveTasks(
			rows.map((row) => ({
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
	}

	// Nothing to lose while extracting or with an empty table, so no question is asked
	function handleCancel() {
		if (extraction.isExtracting || filledCount === 0) {
			extraction.cancel()
			onClose()
			return
		}

		leaveConfirmHandlers.open()
	}

	function handleOpenChange(open: boolean) {
		if (!open) {
			handleCancel()
		}
	}

	function handleRetry() {
		alertHandlers.close()
		extraction.retry()
	}

	function renderBackWithConfirm(button: ReactElement) {
		return (
			<ConfirmPopover
				testId={TEST_IDS.discussionScreen.leaveConfirm}
				trigger={button}
				open={isLeaveConfirmOpen}
				onOpenChange={leaveConfirmHandlers.set}
				onConfirm={onClose}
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

	const showAlert =
		extraction.status !== null && !extraction.isExtracting && !isAlertDismissed

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<Panel data-testid={TEST_IDS.discussionScreen.createTasksModal}>
				<Body>
					<Header>
						<Title>{CREATE_TASKS_LABEL}</Title>
						<DiscussionInfo>
							<DiscussionName>{source.name}</DiscussionName>
							<DiscussionDate>{formatDiscussionDate(source)}</DiscussionDate>
						</DiscussionInfo>
					</Header>

					{extraction.isExtracting ? (
						<ExtractingPane>
							<ExtractionLoader />
							<TasksTableFooter>
								<PrimaryButton title={SAVE_LABEL} width={123} disabled />
								<TasksTableBackButton
									data-testid={TEST_IDS.discussionScreen.createTasksCancel}
									onClick={handleCancel}
								>
									{CANCEL_LABEL}
								</TasksTableBackButton>
							</TasksTableFooter>
						</ExtractingPane>
					) : (
						<CreateTasksTable
							// Remounts with the extracted rows once an extraction ends
							key={extraction.status ?? "manual"}
							initialRows={extraction.rows}
							sourceTags={map(source.tags, "name")}
							isLoading={isPending}
							backLabel={CANCEL_LABEL}
							onBack={handleCancel}
							onSave={handleSave}
							onFilledCountChange={setFilledCount}
							renderBack={renderBackWithConfirm}
							topSlot={
								showAlert &&
								extraction.status && (
									<AIExtractionAlert
										status={extraction.status}
										count={extraction.rows.length}
										onRetry={handleRetry}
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
  white-space: nowrap;
`

const DiscussionName = styled.span`
  font-size: var(--fs-xl);
  line-height: 28px;
  color: var(--foreground);
`

const DiscussionDate = styled.span`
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
