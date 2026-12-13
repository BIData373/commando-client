import styled from "@emotion/styled"
import { map } from "lodash"
import {
	type ReactElement,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react"
import {
	DeadlineType,
	ExtractionStatus,
	SocketEvent,
	type SourceWithTasksDto,
	type TaskDto,
} from "src/api/model"
import {
	getGetSourceQueryKey,
	useExtractSource,
	useGetSource,
} from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import { useSocketHandler } from "src/hooks/useSocketHandler"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries } from "src/query-client"
import { PrimaryButton } from "../shared/PrimaryButton"
import { DataTable } from "../ui/data-table"
import AIExtractionAlert, {
	type AIExtractionAlertCopy,
} from "./AIExtractionAlert"
import { DATA_CELL_ACTIVE_KEY } from "./DeadlineCell"
import { ExtractionLoader } from "./ExtractionLoader"
import TaskAssigneeExpansion from "./TaskAssigneeExpansion"
import columns, { type NewTaskRow, type TaskTableMeta } from "./TasksColumns"
import { TasksTableBackButton, TasksTableFooter } from "./TasksTableFooter"

// ─── Constants ──────────────────────────────────────────────────────────────

const TERMINAL_EXTRACTION_STATUSES = new Set<ExtractionStatus>([
	ExtractionStatus.FINISHED_WITH_TASKS,
	ExtractionStatus.FINISHED_WITHOUT_TASKS,
	ExtractionStatus.BACKEND_ERROR,
	ExtractionStatus.AI_SERVICE_ERROR,
])

const ACTIVE_EXTRACTION_STATUSES = new Set<ExtractionStatus>([
	ExtractionStatus.PENDING,
	ExtractionStatus.IN_PROGRESS,
])

interface CreateTasksTableProps {
	onSave: (tasks: NewTaskRow[]) => void
	onDeleteRow?: (row: NewTaskRow) => void
	onBack: () => void
	isLoading?: boolean
	sourceId?: number
	/** The attachment being extracted; without it, the source's first attachment. */
	extractionAttachmentId?: number
	alertCopy?: AIExtractionAlertCopy
	/** Shows the back button under the extraction loader too. */
	canGoBackWhileExtracting?: boolean
	sourceTags?: string[]
	/** Rows to start from, such as tasks extracted outside this table. */
	initialRows?: NewTaskRow[]
	backLabel?: string
	/** Rendered above the table, such as an extraction alert. */
	topSlot?: ReactNode
	/** Wraps the back button, such as in a confirm popover anchored to it. */
	renderBack?: (button: ReactElement) => ReactNode
	onFilledCountChange?: (count: number) => void
}

const DEFAULT_BACK_LABEL = "חזור"

function renderAsIs(button: ReactElement) {
	return button
}

// ─── Component ──────────────────────────────────────────────────────────────

function CreateTasksTable({
	onSave,
	onDeleteRow,
	onBack,
	isLoading,
	sourceId,
	extractionAttachmentId,
	alertCopy,
	canGoBackWhileExtracting,
	sourceTags = [],
	initialRows,
	backLabel = DEFAULT_BACK_LABEL,
	topSlot,
	renderBack = renderAsIs,
	onFilledCountChange,
}: CreateTasksTableProps) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()

	const nextRowId = useRef(1)

	const [finalStatus, setFinalStatus] = useState<ExtractionStatus | null>(null)
	const [alertDismissed, setAlertDismissed] = useState(false)
	const [extractedCount, setExtractedCount] = useState(0)

	const { data: source } = useGetSource(
		{ id: sourceId ?? -1 },
		{ query: { enabled: sourceId !== undefined } },
	)

	const { mutateAsync: extractSource, isPending: isRetrying } =
		useExtractSource({ mutation: { meta: { toast: { error: true } } } })

	// TODO(multi-attachments): without an id, assumes the first attachment is the extracted one
	const extractionAttachment =
		source?.attachments.find(({ id }) => id === extractionAttachmentId) ??
		source?.attachments[0]
	const extractionStatus = extractionAttachment?.extractionStatus ?? null

	const isExtracting =
		sourceId !== undefined &&
		finalStatus === null &&
		source?.draft &&
		extractionStatus !== null &&
		ACTIVE_EXTRACTION_STATUSES.has(extractionStatus)

	async function handleRetry() {
		if (sourceId !== undefined && extractionAttachment) {
			setFinalStatus(null)
			setAlertDismissed(false)
			await extractSource({
				pathParams: { id: sourceId, attachmentId: extractionAttachment.id },
			})
		}
	}

	const createEmptyRow = useCallback((): NewTaskRow => {
		const id = nextRowId.current++
		return {
			workspaceId,
			id,
			rowKey: String(id),
			title: "",
			deadlineType: DeadlineType.DATE,
			dueDate: null,
			assigneeIds: [],
			assigneeDetails: {},
			tags: [],
			notes: "",
			flagged: false,
		}
	}, [workspaceId])

	const mapTaskDtoToRow = useCallback((task: TaskDto): NewTaskRow => {
		const id = nextRowId.current++
		return {
			workspaceId: task.workspaceId,
			id,
			rowKey: String(id),
			taskId: task.id,
			creationType: task.creationType,
			title: task.title,
			deadlineType: task.deadlineType,
			dueDate: task.dueDate,
			assigneeIds: task.assigneeStatuses.map((s) => s.assignee.id),
			assigneeDetails: Object.fromEntries(
				task.assigneeStatuses.map((s) => [s.assignee.id, s.description]),
			),
			tags: task.tags.map((tag) => tag.name),
			notes: task.notes ?? "",
			flagged: task.flagged,
		}
	}, [])

	useSocketHandler({
		[SocketEvent.TASK_EXTRACTION_FINISHED]: (dto: SourceWithTasksDto) => {
			if (sourceId !== undefined) {
				if (dto.id !== sourceId) {
					return
				}

				invalidateQueries([getGetSourceQueryKey({ id: sourceId })])

				const finishedAttachment =
					dto.attachments.find(({ id }) => id === extractionAttachment?.id) ??
					// TODO(multi-attachments): fallback to the first attachment
					dto.attachments[0]
				const finishedStatus = finishedAttachment?.extractionStatus ?? null

				setFinalStatus(finishedStatus)
				setAlertDismissed(false)

				if (finishedStatus === ExtractionStatus.FINISHED_WITH_TASKS) {
					setExtractedCount(dto.tasks.length)
					setRows([...map(dto.tasks, mapTaskDtoToRow), createEmptyRow()])
				}
			}
		},
	})

	useEffect(() => {
		if (!source || !extractionStatus) {
			return
		}

		if (source.tasks.length > 0) {
			const mapped = source.tasks.map(mapTaskDtoToRow)

			setExtractedCount(mapped.length)
			setRows([...mapped, createEmptyRow()])
		}

		if (TERMINAL_EXTRACTION_STATUSES.has(extractionStatus)) {
			setFinalStatus(extractionStatus)
		}
	}, [source, extractionStatus, createEmptyRow, mapTaskDtoToRow])

	const [rows, setRows] = useState<NewTaskRow[]>(() => [
		...(initialRows ?? []),
		createEmptyRow(),
	])
	const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set())

	function removeExpandedRow(id: number) {
		setExpandedRows((prev) => {
			const next = new Set(prev)
			next.delete(id)
			return next
		})
	}

	function updateRow(id: number, updates: Partial<NewTaskRow>) {
		setRows((prev) => {
			const next = prev.map((r) =>
				r.id === id ? { ...r, ...updates, touched: true } : r,
			)
			const last = next[next.length - 1]
			if (last.title.trim()) {
				next.push(createEmptyRow())
			}
			return next
		})

		if ("assigneeIds" in updates && updates.assigneeIds) {
			const newIds = updates.assigneeIds
			if (newIds.length > 1) {
				setExpandedRows((prev) => new Set(prev).add(id))
			} else {
				removeExpandedRow(id)
			}
		}
	}

	function toggleRowExpansion(id: number) {
		setExpandedRows((prev) => {
			const next = new Set(prev)
			if (next.has(id)) next.delete(id)
			else next.add(id)
			return next
		})
	}

	function deleteRow(id: number) {
		const row = rows.find((r) => r.id === id)
		if (row) onDeleteRow?.(row)

		setRows((prev) => {
			const next = prev.filter((r) => r.id !== id)
			if (next.length === 0) return [createEmptyRow()]
			return next
		})
		removeExpandedRow(id)
	}

	function handleSave() {
		const filled = rows
			.filter((r) => r.title.trim())
			.map((r) => ({
				...r,
				tags: Array.from(new Set([...sourceTags, ...(r.tags ?? [])])),
			}))
		onSave(filled)
	}

	function dismissAlert() {
		setAlertDismissed(true)
	}

	const filledCount = rows.filter((r) => r.title.trim()).length

	useEffect(() => {
		onFilledCountChange?.(filledCount)
	}, [filledCount, onFilledCountChange])
	const hasAnyTask = filledCount > 0 || isLoading

	const backButton = renderBack(
		<TasksTableBackButton
			data-testid={TEST_IDS.discussion.back}
			onClick={onBack}
		>
			{backLabel}
		</TasksTableBackButton>,
	)

	const meta: TaskTableMeta = {
		updateRow,
		expandedRows,
		toggleRowExpansion,
		deleteRow,
		isLastRow: (index: number) => index === rows.length - 1,
		lockedTags: sourceTags,
	}

	return isExtracting ? (
		<ExtractionWrapper data-testid={TEST_IDS.discussion.extracting}>
			<ExtractionLoader />

			<TasksTableFooter>
				<PrimaryButton
					data-testid={TEST_IDS.discussion.save}
					onClick={handleSave}
					disabled={!hasAnyTask}
					title="שמור"
					width={123}
				/>
				{canGoBackWhileExtracting && backButton}
			</TasksTableFooter>
		</ExtractionWrapper>
	) : (
		<TableWrapper data-testid={TEST_IDS.discussion.tasksTable}>
			{topSlot}
			{finalStatus !== null && !alertDismissed && (
				<AIExtractionAlert
					status={finalStatus}
					count={extractedCount}
					onRetry={handleRetry}
					isRetrying={isRetrying}
					onDismiss={dismissAlert}
					copy={alertCopy}
				/>
			)}

			<TableOuterContainer>
				<DataTable
					columns={columns}
					data={rows}
					getRowId={(row) => row.rowKey}
					meta={meta}
					containerClassName="overflow-x-hidden"
					expansionColSpan={columns.length - 1}
					renderRowExpansion={(row) =>
						row.original.assigneeIds.length > 1 &&
						expandedRows.has(row.original.id) ? (
							<TaskAssigneeExpansion
								workspaceId={workspaceId}
								row={row.original}
								onUpdateRow={(updates) => updateRow(row.original.id, updates)}
								onCollapse={() => toggleRowExpansion(row.original.id)}
							/>
						) : null
					}
				/>
			</TableOuterContainer>

			<TasksTableFooter>
				<PrimaryButton
					data-testid={TEST_IDS.discussion.save}
					onClick={handleSave}
					disabled={!hasAnyTask}
					title={`שמור${hasAnyTask ? ` (${filledCount})` : ""}`}
					width={123}
					loading={isLoading}
				/>
				{backButton}
			</TasksTableFooter>
		</TableWrapper>
	)
}

export default CreateTasksTable

// ─── Extraction Styled Components ────────────────────────────────────────────

const ExtractionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;
  min-height: 0;
  justify-content: space-between;
`

// ─── Table Styled Components ────────────────────────────────────────────────

const TableWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;
  min-height: 0;
  gap: 16px;
  overflow-x: auto;
  `

const TableOuterContainer = styled.div`
  direction: ltr;
  flex: 1;
  min-height: 0;
  overflow-x: auto;
  overflow-y: auto;

  table {
    direction: rtl;
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    min-width: 0 !important;
    width: 100% !important;
  }

  th {
    height: 48px;
    padding: 12px;
    background: var(--background);
    border-top: 0.5px solid var(--Background-color-bg-text-active);
    border-bottom: 0.5px solid var(--Background-color-bg-text-active);
    border-inline-end: 0.5px solid var(--Background-color-bg-text-active);
    text-align: start;
    vertical-align: middle;
    white-space: nowrap;

    &:first-of-type {
      border-inline-start: 0.5px solid var(--Background-color-bg-text-active);
      border-start-start-radius: 8px;
    }

    &:nth-last-of-type(2) {
      border-start-end-radius: 8px;
    }

    &:last-of-type {
      border: none;
      background: var(--background);
      padding: 0;
    }
  }

  tr[data-slot="table-row"] {
    position: relative;

    &:hover td {
      background: var(--background-area);
    }

    &:hover td:last-of-type {
      background: var(--background);
    }

    &:last-of-type td:first-of-type {
      border-end-start-radius: 8px;
    }

    &:last-of-type td:nth-last-of-type(2) {
      border-end-end-radius: 8px;
    }
  }

  td {
    height: 44px;
    padding: 0;
    background: var(--background);
    vertical-align: middle;

    tr[data-expansion-row] > & {
      padding: 0 12px;
    }

    &:not(:last-of-type) {
      border-bottom: 0.5px solid var(--Background-color-bg-text-active);
      border-inline-end: 0.5px solid var(--Background-color-bg-text-active);
    }

    &:first-of-type {
      border-inline-start: 0.5px solid var(--Background-color-bg-text-active);
    }

    tr:not([data-expansion-row]) > &:last-of-type {
      border: none;
      background: transparent;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    &:focus-within:not(:last-of-type) {
    &:focus-within,
    &:has([${DATA_CELL_ACTIVE_KEY}="true"]) {
      outline: 1px solid var(--button-color-hover);
      outline-offset: -2px;
    }
  }
}
`
