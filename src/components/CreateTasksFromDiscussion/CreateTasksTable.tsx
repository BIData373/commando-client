import styled from "@emotion/styled"
import type { Row } from "@tanstack/react-table"
import { filter, map } from "lodash"
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"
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
import type { AppTableFeatures } from "src/consts/table-features"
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
import { TasksTableFooter } from "./TasksTableFooter"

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

function getRowKey(row: NewTaskRow) {
	return row.rowKey
}

interface ExtractionTarget {
	sourceId: number
	attachmentId: number
}

interface CreateTasksTableProps {
	onSave: (tasks: NewTaskRow[]) => void
	onDeleteRow?: (row: NewTaskRow) => void
	isLoading?: boolean
	/** The extraction whose tasks fill the table, followed until it finishes. */
	extraction?: ExtractionTarget
	alertCopy?: AIExtractionAlertCopy
	/** Shows the back button under the extraction loader too. */
	canGoBackWhileExtracting?: boolean
	sourceTags?: string[]
	backButton: ReactNode
	/** Rendered above the table, such as an extraction alert. */
	topSlot?: ReactNode
	onFilledCountChange?: (count: number) => void
}

// ─── Component ──────────────────────────────────────────────────────────────

function CreateTasksTable({
	onSave,
	onDeleteRow,
	isLoading,
	extraction,
	alertCopy,
	canGoBackWhileExtracting,
	sourceTags = [],
	backButton,
	topSlot,
	onFilledCountChange,
}: CreateTasksTableProps) {
	const sourceId = extraction?.sourceId
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()

	const nextRowId = useRef(1)
	// The extracted drafts fill the table once, so refetches never overwrite what the user edited
	const areDraftsLoadedRef = useRef(false)

	const [alertDismissed, setAlertDismissed] = useState(false)

	// Drafts are only returned on request: the extraction's tasks are drafts until saved
	// Always fetched fresh on mount: a cached source still holds the status of the previous extraction
	const { data: source, isFetching } = useGetSource(
		{ id: sourceId ?? -1 },
		{ includeDrafts: true },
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

	const extractionAttachment = source?.attachments.find(
		({ id }) => id === extraction?.attachmentId,
	)
	const extractionStatus = extractionAttachment?.extractionStatus ?? null
	// The source also carries its live tasks: only the extraction's drafts belong in the table
	const extractedDrafts = filter(source?.tasks, "draft")
	const extractedCount = extractedDrafts.length

	// A finished status only counts once it is fresh from the server, not a cached one
	const resolvedStatus =
		!isFetching &&
		extractionStatus !== null &&
		TERMINAL_EXTRACTION_STATUSES.has(extractionStatus)
			? extractionStatus
			: null

	// Loading until the server says the extraction is over, including while its status is not known yet
	const isExtracting =
		sourceId !== undefined &&
		resolvedStatus === null &&
		(isRetrying ||
			isFetching ||
			extractionStatus === null ||
			ACTIVE_EXTRACTION_STATUSES.has(extractionStatus))

	async function handleRetry() {
		if (sourceId !== undefined && extractionAttachment) {
			setAlertDismissed(false)
			areDraftsLoadedRef.current = false
			await extractSource({
				pathParams: { id: sourceId, attachmentId: extractionAttachment.id },
			})
			invalidateQueries([getGetSourceQueryKey({ id: sourceId })])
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
			isDraft: task.draft,
		}
	}, [])

	// The event only says the extraction is over: the table reads the result from the refetched source
	useSocketHandler({
		[SocketEvent.TASK_EXTRACTION_FINISHED]: (dto: SourceWithTasksDto) => {
			if (sourceId !== undefined && dto.id === sourceId) {
				setAlertDismissed(false)
				invalidateQueries([getGetSourceQueryKey({ id: sourceId })])
			}
		},
	})

	useEffect(() => {
		if (!source || isFetching || !extractionStatus) {
			return
		}

		if (!TERMINAL_EXTRACTION_STATUSES.has(extractionStatus)) {
			return
		}

		if (extractedDrafts.length > 0 && !areDraftsLoadedRef.current) {
			areDraftsLoadedRef.current = true
			setRows([...map(extractedDrafts, mapTaskDtoToRow), createEmptyRow()])
		}
	}, [
		source,
		isFetching,
		extractionStatus,
		extractedDrafts,
		createEmptyRow,
		mapTaskDtoToRow,
	])

	const [rows, setRows] = useState<NewTaskRow[]>([createEmptyRow()])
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

	const meta: TaskTableMeta = {
		updateRow,
		expandedRows,
		toggleRowExpansion,
		deleteRow,
		isLastRow: (index: number) => index === rows.length - 1,
		lockedTags: sourceTags,
	}

	const saveTitle = hasAnyTask ? `שמור (${filledCount})` : "שמור"

	function renderRowExpansion({ original }: Row<AppTableFeatures, NewTaskRow>) {
		if (original.assigneeIds.length <= 1 || !expandedRows.has(original.id)) {
			return null
		}

		return (
			<TaskAssigneeExpansion
				workspaceId={workspaceId}
				row={original}
				onUpdateRow={updateRow}
				onCollapse={toggleRowExpansion}
			/>
		)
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
			{resolvedStatus !== null && !alertDismissed && (
				<AIExtractionAlert
					status={resolvedStatus}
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
					getRowId={getRowKey}
					meta={meta}
					containerClassName="overflow-x-hidden"
					expansionColSpan={columns.length - 1}
					renderRowExpansion={renderRowExpansion}
				/>
			</TableOuterContainer>

			<TasksTableFooter>
				<PrimaryButton
					data-testid={TEST_IDS.discussion.save}
					onClick={handleSave}
					disabled={!hasAnyTask}
					title={saveTitle}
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
