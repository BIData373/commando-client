import styled from "@emotion/styled"
import type {
	ColumnDef,
	ColumnFiltersState,
	RowSelectionState,
} from "@tanstack/react-table"
import { keyBy, uniqBy } from "lodash"
import type React from "react"
import { useDeferredValue, useMemo, useState } from "react"
import type { TaskRowDto, WorkspaceStatusDto } from "src/api/model"
import {
	DeadlineType,
	PermissionType,
	WorkspaceStatusType,
} from "src/api/model"
import { useDeleteTask } from "src/api/task/task"
import { toast } from "src/components/Toast/toast-api"

import type { AppTableFeatures } from "src/consts/table-features"
import { TEST_IDS } from "src/consts/test-ids"
import { mergedCellStyles } from "src/functions/cell-text-fill"
import {
	buildRowMenuActions,
	type TaskArchiveEntry,
	type TaskRowHandlers,
} from "src/functions/row-actions"

import {
	deleteTaskMessage,
	updateStatusMessage,
} from "src/functions/toast-messages"
import { useTaskColumns } from "src/hooks/useTaskColumns"
import { useUpdateTaskStatus } from "src/hooks/useUpdateTaskStatus"
import { useTasksFilters } from "src/providers/TasksFiltersProvider"
import { TaskTableProvider } from "src/providers/TaskTableProvider"
import { runBatch } from "src/utils/batch-utils"
import { getEmptyState } from "src/utils/empty-state-utils"
import { buildFilterOptionsMap } from "src/utils/filter-utils"
import {
	buildUrlColumnFilters,
	DISABLED_CLICK_COLUMNS,
	EMPTY_LIST,
	getEnumColumnFilter,
	groupRowsByTask,
	TASK_COLUMN_ID,
	TASK_ROW_ID_SEPARATOR,
} from "src/utils/task-table-utils"
import { EmptyCardState } from "../shared/EmptyCardState"
import { DataTable } from "../ui/data-table"
import { BulkActionsBar } from "./BulkActionsBar"
import { RowContextMenu } from "./RowContextMenu"

interface TaskTableProps<TTask extends TaskRowDto> {
	tasks: TTask[]
	getPermissionType(task?: TTask): PermissionType | null | undefined
	columnOrder: (keyof TTask)[]
	hiddenColumns: Set<keyof TTask>
	statuses?: WorkspaceStatusDto[]
	onEdit?: (taskId: number) => void
	onAddComment?: (taskId: number) => void
	onClick?: (taskId: number) => void
	extraColumns?: ColumnDef<AppTableFeatures, TTask>[]
	showHeader?: boolean
	statusFilter?: WorkspaceStatusType[]
	deadlineTypeFilter?: DeadlineType[]
	assigneeFilter?: string[]
	onFiltersChange?: (
		statusFilter: WorkspaceStatusType[],
		deadlineTypeFilter: DeadlineType[],
	) => void
	isLoading?: boolean
	hideStatusAction?: boolean
	showActionsColumn?: boolean
	allowDelete?: boolean
	onArchive?: (tasks: TaskArchiveEntry[]) => void
	onUnarchive?: (tasks: TaskArchiveEntry[]) => void
	onChangeSuccess?(): void
	/** Drops the table's own frame and scroll, for a table rendered inside another card that scrolls. */
	bare?: boolean
	/** Replaces the default empty state; `null` renders no empty row at all. */
	emptyState?: React.ReactNode
	/** Shows the other assignees' count on every row, even when the task's rows are merged. */
	alwaysShowOtherAssignees?: boolean
}

interface ContextMenuState<TTask extends TaskRowDto> {
	task: TTask
	x: number
	y: number
}

function getTaskRowId(row: TaskRowDto) {
	return row.rowKey
}

function TaskTable<TTask extends TaskRowDto>({
	tasks,
	getPermissionType,
	columnOrder,
	hiddenColumns,
	statuses,
	onEdit,
	onAddComment,
	onClick,
	extraColumns = EMPTY_LIST,
	showHeader = true,
	statusFilter = EMPTY_LIST,
	deadlineTypeFilter = EMPTY_LIST,
	assigneeFilter = EMPTY_LIST,
	onFiltersChange,
	onChangeSuccess,
	isLoading,
	hideStatusAction = false,
	showActionsColumn = true,
	onArchive,
	onUnarchive,
	allowDelete = true,
	bare = false,
	emptyState,
	alwaysShowOtherAssignees = false,
}: TaskTableProps<TTask>) {
	const {
		searchQuery,
		activeQuickFilters,
		dateRange,
		sorting,
		setSorting,
		columnsFilters,
		setColumnsFilters,
	} = useTasksFilters()

	const deferredSearchQuery = useDeferredValue(searchQuery)

	const { mutateAsync: deleteTaskMutate } = useDeleteTask({
		mutation: { onSuccess: onChangeSuccess },
	})

	const updateStatus = useUpdateTaskStatus()

	const [selectMode, setSelectMode] = useState(false)
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
	const [titleExpanded, setTitleExpanded] = useState(false)
	const [contextMenu, setContextMenu] =
		useState<ContextMenuState<TTask> | null>(null)

	function handleToggleTitleExpanded() {
		setTitleExpanded((prev) => !prev)
	}

	const columnFilters: ColumnFiltersState = useMemo(
		() =>
			uniqBy(
				[
					...buildUrlColumnFilters(
						statusFilter,
						deadlineTypeFilter,
						assigneeFilter,
					),
					...columnsFilters,
				],
				"id",
			),
		[statusFilter, deadlineTypeFilter, assigneeFilter, columnsFilters],
	)

	function handleColumnFiltersChange(
		updater: React.SetStateAction<ColumnFiltersState>,
	) {
		const newFilters =
			typeof updater === "function" ? updater(columnFilters) : updater

		setColumnsFilters(newFilters)
		onFiltersChange?.(
			getEnumColumnFilter(
				newFilters,
				"status",
				Object.values(WorkspaceStatusType),
			),
			getEnumColumnFilter(
				newFilters,
				"deadlineType",
				Object.values(DeadlineType),
			),
		)
	}

	const tasksByRowKey = useMemo(() => keyBy(tasks, "rowKey"), [tasks])

	const selectedRowKeys = Object.keys(rowSelection).filter(
		(key) => rowSelection[key],
	)

	const selectedTasks = selectedRowKeys
		.map((rowKey) => tasksByRowKey[rowKey])
		.filter((task) => task !== undefined)

	// FIX Seperate state?
	const selectedTaskIds = selectedRowKeys.map((key) =>
		Number(key.split(TASK_ROW_ID_SEPARATOR)[0]),
	)

	const bulkDeleteDisabled = selectedTasks.some(
		(task) => getPermissionType(task) !== PermissionType.MANAGER,
	)

	const bulkStatusDisabled =
		selectedTaskIds.length === 0 ||
		selectedRowKeys.some((rowKey) => !tasksByRowKey[rowKey]?.editable)

	function handleEnterSelectMode(rowKey: string) {
		setSelectMode(true)
		setRowSelection((prev) =>
			selectMode ? { ...prev, [rowKey]: true } : { [rowKey]: true },
		)
	}

	function handleExitSelectMode() {
		setSelectMode(false)
		setRowSelection({})
	}

	async function removeTasks(taskIds: number[]) {
		const deleted = await runBatch(taskIds, (id) =>
			deleteTaskMutate({ pathParams: { id } }),
		)

		toast.batch(deleted, { message: deleteTaskMessage })
	}

	function getSelectedArchiveEntries() {
		return selectedTasks.map(({ id, assignee }) => ({
			id,
			assigneeId: assignee?.id,
		}))
	}

	function handleBulkArchive() {
		onArchive?.(getSelectedArchiveEntries())
		handleExitSelectMode()
	}

	function handleBulkUnarchive() {
		onUnarchive?.(getSelectedArchiveEntries())
		handleExitSelectMode()
	}

	function handleBulkDelete() {
		removeTasks(selectedTaskIds)
		handleExitSelectMode()
	}

	async function bulkUpdateStatus(status: WorkspaceStatusDto) {
		const results = await Promise.all(
			selectedTasks.map((task) =>
				updateStatus(task.id, task.assignee?.id, status),
			),
		)

		const succeeded = results.filter(Boolean).length

		toast.batch(
			{ succeeded, failed: results.length - succeeded },
			{ message: updateStatusMessage },
		)
	}

	const filterOptionsMap = useMemo(() => buildFilterOptionsMap(tasks), [tasks])

	const groupedTasks = useMemo(() => groupRowsByTask(tasks), [tasks])

	const { columns, columnVisibility } = useTaskColumns({
		columnOrder,
		hiddenColumns,
		extraColumns,
		selectable: selectMode,
		showMenuColumn: showActionsColumn,
	})

	const rowHandlers: TaskRowHandlers<TTask> = {
		onEdit,
		onAddComment,
		onArchive,
		onUnarchive,
		onDelete: allowDelete ? removeTasks : undefined,
		onEnterSelectMode: handleEnterSelectMode,
		getPermissionType,
	}

	function handleCellClick(row: { original: TTask }, columnId: string) {
		if (!DISABLED_CLICK_COLUMNS.has(columnId)) {
			onClick?.(row.original.id)
		}
	}

	function handleRowContextMenu(
		row: { original: TTask },
		event: React.MouseEvent,
	) {
		event.preventDefault()
		setContextMenu({
			task: row.original,
			x: event.clientX,
			y: event.clientY,
		})
	}

	function handleContextMenuOpenChange(open: boolean) {
		if (!open) setContextMenu(null)
	}

	return (
		<TaskTableProvider
			searchQuery={deferredSearchQuery}
			statuses={statuses}
			filterOptionsMap={filterOptionsMap}
			titleExpanded={titleExpanded}
			onToggleTitleExpanded={handleToggleTitleExpanded}
			showUnreadDot
			alwaysShowOtherAssignees={alwaysShowOtherAssignees}
			handlers={rowHandlers}
		>
			<TableWrapper
				$bare={bare}
				data-testid={TEST_IDS.tasks.table}
				data-title-expanded={titleExpanded || undefined}
			>
				<DataTable
					columns={columns}
					data={groupedTasks}
					rowSelection={rowSelection}
					onRowSelectionChange={selectMode ? setRowSelection : undefined}
					columnFilters={columnFilters}
					onColumnFiltersChange={handleColumnFiltersChange}
					sorting={sorting}
					onSortingChange={setSorting}
					columnVisibility={columnVisibility}
					getRowId={getTaskRowId}
					highlightedRowIds={
						contextMenu ? new Set([contextMenu.task.rowKey]) : undefined
					}
					variableRowHeight={titleExpanded}
					onCellClick={handleCellClick}
					onRowContextMenu={
						showActionsColumn ? handleRowContextMenu : undefined
					}
					showHeader={showHeader}
					isLoading={isLoading}
					isPending={searchQuery !== deferredSearchQuery}
					emptyState={
						emptyState !== undefined ? (
							emptyState
						) : (
							<EmptyCardState
								{...getEmptyState(
									activeQuickFilters,
									searchQuery,
									tasks.length > 0,
									dateRange,
								)}
							/>
						)
					}
				/>
			</TableWrapper>
			<RowContextMenu
				position={contextMenu ? { x: contextMenu.x, y: contextMenu.y } : null}
				onOpenChange={handleContextMenuOpenChange}
				actions={
					contextMenu ? buildRowMenuActions(rowHandlers, contextMenu.task) : {}
				}
			/>
			<BulkActionsBar
				isVisible={selectMode}
				selectedCount={selectedTaskIds.length}
				statuses={hideStatusAction ? undefined : statuses}
				onChangeStatus={bulkUpdateStatus}
				onArchive={onArchive ? handleBulkArchive : undefined}
				onUnarchive={onUnarchive ? handleBulkUnarchive : undefined}
				onDelete={allowDelete ? handleBulkDelete : undefined}
				deleteDisabled={bulkDeleteDisabled}
				statusDisabled={bulkStatusDisabled}
				onExitSelect={handleExitSelectMode}
			/>
		</TaskTableProvider>
	)
}

export { TaskTable }

// ─── Table ────────────────────────────────────────────────────────────────────

/** Columns whose cells fill their row's height themselves (see `useTextFillLayout`). */
const TEXT_FILL_COLUMN_IDS = [
	TASK_COLUMN_ID.source,
	TASK_COLUMN_ID.lastMessage,
	TASK_COLUMN_ID.tags,
	TASK_COLUMN_ID.notes,
]

const NOT_TEXT_FILL_COLUMNS = TEXT_FILL_COLUMN_IDS.map(
	(id) => `:not([data-column-id="${id}"])`,
).join("")

const TableWrapper = styled.div<{ $bare: boolean }>`
  min-width: 0;
  width: 100%;
  max-height: ${({ $bare }) => ($bare ? "none" : "100%")};
  box-sizing: border-box;
  direction: ltr;
  border-radius: ${({ $bare }) => ($bare ? "0" : "8px")};
  border: ${({ $bare }) =>
		$bare ? "none" : "0.5px solid var(--Background-color-bg-text-active)"};
  background: var(--background);
  box-shadow: ${({ $bare }) => ($bare ? "none" : "var(--card-shadow-default)")};
  overflow: ${({ $bare }) => ($bare ? "visible" : "hidden")};
  --table-header-height: 48px;
  --table-row-height: 43px;

  [data-slot="table-container"] {
    overflow: ${({ $bare }) => ($bare ? "visible" : "auto")};
    max-height: ${({ $bare }) => ($bare ? "none" : "100%")};
    direction: ltr;
    overscroll-behavior: contain;
  }

  table {
    direction: rtl;
    width: 100%;
    table-layout: fixed;
  }

  tr {
    border-bottom: none;

    &:hover,
    &[data-highlighted],
    &:has([data-slot="dropdown-menu-trigger"][data-state="open"]) {
      background: var(--table-rows-bg-hover);
    }
  }

  th {
    position: sticky;
    top: 0;
    z-index: var(--z-dropdown);
    font-size: var(--fs-base);
    font-weight: 500;
    line-height: 24px;
    color: var(--text-color);
    height: var(--table-header-height);
    white-space: normal;
    background: var(--background);
    border-right: 0.5px solid var(--Background-color-bg-text-active);
    box-shadow: inset 0 -0.5px 0 0 var(--Background-color-bg-text-active);
    cursor: default;

    &:first-of-type {
      border-right: none;
    }
  }

  td {
    position: relative;
    vertical-align: middle;
    cursor: default;
  }

  td:not([data-virtual-spacer]) {
    padding: 0 6px;
    height: var(--table-row-height);
    max-height: var(--table-row-height);
    overflow: hidden;
    border: 0.5px solid var(--Background-color-bg-text-active);

    &[rowspan] {
      ${mergedCellStyles}
    }

    &[data-column-id="${TASK_COLUMN_ID.serialId}"],
    &[data-column-id="${TASK_COLUMN_ID.select}"] {
      border-right: none;
    }

    &:last-of-type {
      border-left: none;
    }

    &[data-column-id="status"] {
      cursor: pointer;

      &:hover {
        background: var(--status-cell-bg-hover);
      }
    }
  }

  td[data-virtual-spacer] {
    padding: 0;
    border: none;
    max-height: none;
    overflow: visible;
  }

  &[data-title-expanded] td[data-column-id="title"] {
    height: auto;
    max-height: none;
  }

  /* Text cells fill the height the title gave their row from the top, and never stretch it */
  ${TEXT_FILL_COLUMN_IDS.map((id) => `&[data-title-expanded] td[data-column-id="${id}"]`).join(", ")} {
    vertical-align: top;
  }

  /* A merged cell belongs to every row it covers and fills its own space, so a wrapped row doesn't expand it */
  &[data-title-expanded] tr:has([data-cell-wrapped]) td:not([data-virtual-spacer]):not([rowspan])${NOT_TEXT_FILL_COLUMNS} {
    vertical-align: top;
    padding-block-start: 10px;

    & > * {
      align-items: flex-start;
    }
  }

  &[data-title-expanded] tr:has([data-cell-wrapped]) td:not([data-virtual-spacer]):not([rowspan]):not([data-column-id="title"])${NOT_TEXT_FILL_COLUMNS} {
    max-height: none;

    span, div {
      white-space: normal;
      text-overflow: clip;
      -webkit-line-clamp: unset;
      -webkit-box-orient: unset;
      overflow-wrap: break-word;
    }

    [data-overflow-row] {
      flex-wrap: wrap;

      & > * {
        position: static;
        visibility: visible;
        pointer-events: auto;
      }

      [data-overflow-indicator] {
        display: none;
      }
    }
  }
`
