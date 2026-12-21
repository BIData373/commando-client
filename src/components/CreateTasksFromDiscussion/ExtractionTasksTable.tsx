import styled from "@emotion/styled"
import { filter } from "lodash"
import { type ReactNode, useState } from "react"
import { ExtractionStatus, SocketEvent } from "src/api/model"
import {
	getGetSourceReviewQueryKey,
	useExtractSource,
	useGetSourceReview,
} from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import { useSocketHandler } from "src/hooks/useSocketHandler"
import { invalidateQueries } from "src/query-client"
import { PrimaryButton } from "../shared/PrimaryButton"
import AIExtractionAlert, {
	type AIExtractionAlertCopy,
} from "./AIExtractionAlert"
import CreateTasksTable from "./CreateTasksTable"
import { ExtractionLoader } from "./ExtractionLoader"
import type { NewTaskRow } from "./TasksColumns"
import { TasksTableFooter } from "./TasksTableFooter"

const TERMINAL_EXTRACTION_STATUSES = new Set<ExtractionStatus>([
	ExtractionStatus.FINISHED_WITH_TASKS,
	ExtractionStatus.FINISHED_WITHOUT_TASKS,
	ExtractionStatus.BACKEND_ERROR,
	ExtractionStatus.AI_SERVICE_ERROR,
])

interface ExtractionTarget {
	sourceId: number
	attachmentId: number
}

interface ExtractionTasksTableProps {
	onSave: (tasks: NewTaskRow[]) => void
	onDeleteRow?: (row: NewTaskRow) => void
	isLoading?: boolean
	/** The extraction whose drafts fill the table, followed until its document is done. */
	extraction?: ExtractionTarget
	alertCopy?: AIExtractionAlertCopy
	/** Shows the back button under the extraction loader too. */
	canGoBackWhileExtracting?: boolean
	sourceTags?: string[]
	backButton: ReactNode
	/** Rendered above the table, such as an error alert. */
	topSlot?: ReactNode
	onFilledCountChange?: (count: number) => void
}

/**
 * Follows an extraction through its document's status: a loader while it runs, then the table
 * starting from the drafts it made, with an alert for how it ended. Without an extraction it is
 * just the table.
 */
function ExtractionTasksTable({
	extraction,
	alertCopy,
	canGoBackWhileExtracting,
	backButton,
	topSlot,
	...tableProps
}: ExtractionTasksTableProps) {
	const sourceId = extraction?.sourceId
	const [isAlertDismissed, setIsAlertDismissed] = useState(false)

	// Fetched fresh on mount: a cached source still holds the status of the previous extraction
	const { data: source, isFetching } = useGetSourceReview(
		{ id: sourceId ?? -1 },
		{
			query: {
				enabled: sourceId !== undefined,
				staleTime: 0,
				refetchOnMount: "always",
			},
		},
	)

	const { mutateAsync: extractSource, isPending: isRetrying } =
		useExtractSource({ mutation: { meta: { toast: { error: true } } } })

	// The event only says the extraction is over: the result is read from the refetched source
	useSocketHandler({
		[SocketEvent.TASK_EXTRACTION_FINISHED]: ({ id }: { id: number }) => {
			if (sourceId !== undefined && id === sourceId) {
				invalidateQueries([getGetSourceReviewQueryKey({ id: sourceId })])
			}
		},
	})

	if (sourceId === undefined) {
		return (
			<CreateTasksTable
				backButton={backButton}
				topSlot={topSlot}
				{...tableProps}
			/>
		)
	}

	const attachment = source?.attachments.find(
		({ id }) => id === extraction?.attachmentId,
	)
	const status = attachment?.extractionStatus
	// A finished status only counts once it is fresh from the server, not a cached one
	const isDone =
		!isFetching &&
		!isRetrying &&
		!!status &&
		TERMINAL_EXTRACTION_STATUSES.has(status)

	async function handleRetry() {
		if (attachment) {
			setIsAlertDismissed(false)
			await extractSource({
				pathParams: { id: sourceId as number, attachmentId: attachment.id },
			})
			invalidateQueries([
				getGetSourceReviewQueryKey({ id: sourceId as number }),
			])
		}
	}

	if (!isDone || !status) {
		return (
			<ExtractionWrapper data-testid={TEST_IDS.discussion.extracting}>
				<ExtractionLoader />

				<TasksTableFooter>
					<PrimaryButton
						data-testid={TEST_IDS.discussion.save}
						title="שמור"
						width={123}
						disabled
					/>
					{canGoBackWhileExtracting && backButton}
				</TasksTableFooter>
			</ExtractionWrapper>
		)
	}

	// The source also carries its live tasks: only the extraction's drafts belong in the table
	const drafts = filter(source?.tasks, "draft")

	return (
		<CreateTasksTable
			{...tableProps}
			backButton={backButton}
			initialTasks={drafts}
			topSlot={
				<>
					{topSlot}
					{!isAlertDismissed && (
						<AIExtractionAlert
							status={status}
							count={drafts.length}
							onRetry={handleRetry}
							isRetrying={isRetrying}
							onDismiss={() => setIsAlertDismissed(true)}
							copy={alertCopy}
						/>
					)}
				</>
			}
		/>
	)
}

export default ExtractionTasksTable

const ExtractionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;
  min-height: 0;
  justify-content: space-between;
`
