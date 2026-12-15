import styled from "@emotion/styled"
import { map, uniq } from "lodash"
import type { TaskRowDto } from "src/api/model"
import type { DiscussionColumnId } from "src/functions/discussion-screen-utils"
import { useHeadlessTable } from "src/hooks/useHeadlessTable"
import { useTasksFilters } from "src/providers/TasksFiltersProvider"
import { buildCountingColumns } from "src/utils/task-table-utils"
import { ColumnVisibilityDropdown } from "../Tasks/ColumnVisibilityDropdown"
import { ExportButton, type TaskExport } from "../Tasks/ExportButton"

interface DiscussionTasksToolbarProps {
	activeTasks: TaskRowDto[]
	archivedTasks: TaskRowDto[]
	exportFilePrefix: string
}

const COUNTING_COLUMNS = buildCountingColumns<TaskRowDto>()

/** Only the column picker and the export: no search, quick filters or dates here. */
export function DiscussionTasksToolbar({
	activeTasks,
	archivedTasks,
	exportFilePrefix,
}: DiscussionTasksToolbarProps) {
	const { columnOrder, hiddenColumns, columnsFilters, sorting } =
		useTasksFilters()

	const activeTable = useHeadlessTable({
		data: activeTasks,
		columns: COUNTING_COLUMNS,
		columnFilters: columnsFilters,
		sorting,
	})

	const archivedTable = useHeadlessTable({
		data: archivedTasks,
		columns: COUNTING_COLUMNS,
		columnFilters: columnsFilters,
		sorting,
	})

	// Exported as shown: the active rows, then the archived group
	function getExport(): TaskExport<TaskRowDto> {
		const rows = [
			...activeTable.getSortedRowModel().rows,
			...archivedTable.getSortedRowModel().rows,
		].map((row) => row.original)

		return {
			rows,
			messagesParams: { taskIds: uniq(map(rows, "id")) },
		}
	}

	return (
		<Toolbar>
			<ColumnVisibilityDropdown />
			<ExportButton
				getExport={getExport}
				columnOrder={columnOrder as DiscussionColumnId[]}
				hiddenColumns={hiddenColumns as Set<DiscussionColumnId>}
				exportFilePrefix={exportFilePrefix}
			/>
		</Toolbar>
	)
}

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
`
