import styled from "@emotion/styled"
import type { Row } from "@tanstack/react-table"
import { map } from "lodash"
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { DeadlineType, type TaskDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import { TEST_IDS } from "src/consts/test-ids"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { PrimaryButton } from "../shared/PrimaryButton"
import { DataTable } from "../ui/data-table"
import { DATA_CELL_ACTIVE_KEY } from "./DeadlineCell"
import TaskAssigneeExpansion from "./TaskAssigneeExpansion"
import columns, { type NewTaskRow, type TaskTableMeta } from "./TasksColumns"
import { TasksTableFooter } from "./TasksTableFooter"

function getRowKey(row: NewTaskRow) {
	return row.rowKey
}

interface CreateTasksTableProps {
	onSave: (tasks: NewTaskRow[]) => void
	onDeleteRow?: (row: NewTaskRow) => void
	isLoading?: boolean
	/** The extracted drafts the table starts with. */
	initialTasks?: TaskDto[]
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
	initialTasks,
	sourceTags = [],
	backButton,
	topSlot,
	onFilledCountChange,
}: CreateTasksTableProps) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()

	const nextRowId = useRef(1)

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

	function mapTaskDtoToRow(task: TaskDto): NewTaskRow {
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
	}

	// Starts from the extracted drafts and is edited from there, so a refetch never overwrites it
	const [rows, setRows] = useState<NewTaskRow[]>(() => [
		...map(initialTasks, mapTaskDtoToRow),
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

	return (
		<TableWrapper data-testid={TEST_IDS.discussion.tasksTable}>
			{topSlot}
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
