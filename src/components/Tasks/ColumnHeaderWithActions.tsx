import styled from "@emotion/styled"
import type { Column, RowData } from "@tanstack/react-table"
import { type ReactNode, useState } from "react"
import { TbArrowsSort } from "react-icons/tb"
import type { AppTableFeatures } from "src/consts/table-features"
import { TEST_IDS } from "src/consts/test-ids"
import type { FilterOption } from "../../utils/filter-utils"
import { ColumnFilterDropdown } from "./ColumnFilterDropdown"

interface ColumnHeaderWithActionsProps<TData extends RowData, TValue> {
	label: ReactNode
	column: Column<AppTableFeatures, TData, TValue>
	filterOptions?: FilterOption[]
}

function ColumnHeaderWithActions<TData extends RowData, TValue>({
	label,
	column,
	filterOptions,
}: ColumnHeaderWithActionsProps<TData, TValue>) {
	const [filterOpen, setFilterOpen] = useState(false)
	const canSort = column.getCanSort()
	const filterValue = (column.getFilterValue() as string[] | undefined) ?? []
	const activeValues = new Set(filterValue)
	const isFilterable = column.getCanFilter() && filterOptions !== undefined
	const isSearchable = column.columnDef.meta?.searchable ?? false

	// Faceting walks every row (and every tag), so only pay for it while the options are visible
	const availableValues =
		isFilterable && filterOpen ? column.getFacetedUniqueValues() : undefined

	const visibleFilterOptions =
		availableValues && filterOptions
			? filterOptions.filter(({ value }) => availableValues.has(value))
			: (filterOptions ?? [])

	const isFilterActive = filterValue.length > 0
	const isSortActive = column.getIsSorted() !== false
	const alwaysShow = isFilterActive || isSortActive || filterOpen

	function handleApplyFilter(values: Set<string>) {
		column.setFilterValue(values.size > 0 ? [...values] : undefined)
	}

	return (
		<HeaderWrapper $alwaysShow={alwaysShow}>
			<Label>{label}</Label>
			<ActionsArea data-slot="actions-area" $show={alwaysShow}>
				{isFilterable && (
					<ColumnFilterDropdown
						options={visibleFilterOptions}
						activeValues={activeValues}
						onApply={handleApplyFilter}
						isActive={isFilterActive}
						onOpenChange={setFilterOpen}
						searchable={isSearchable}
					/>
				)}
				{canSort && (
					<SortIconButton
						data-testid={TEST_IDS.tasks.columnSortTrigger}
						data-active={isSortActive || undefined}
						data-sort-direction={column.getIsSorted() || undefined}
						$active={isSortActive}
						onClick={() => column.toggleSorting()}
					>
						<TbArrowsSort size={16} />
						{isSortActive && <ActiveBadge />}
					</SortIconButton>
				)}
			</ActionsArea>
		</HeaderWrapper>
	)
}

export { ColumnHeaderWithActions }

// ─── Styled ──────────────────────────────────────────────────────────────────

const ActiveBadge = styled.span`
  position: absolute;
  top: -2px;
  inset-inline-start: -2px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #1677FF;
`

const SortIconButton = styled.button<{ $active: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: none;
  background: none;
  padding: 0;
  cursor: pointer;
  color: ${({ $active }) => ($active ? "#1677FF" : "rgba(0, 0, 0, 0.45)")};
  flex-shrink: 0;

  &:hover {
    color: ${({ $active }) => ($active ? "#1677FF" : "rgba(0, 0, 0, 0.65)")};
  }
`

const ActionsArea = styled.div<{ $show: boolean }>`
  position: absolute;
  inset-inline-end: 0;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transition: opacity 0.15s;
`

const HeaderWrapper = styled.div<{ $alwaysShow: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  min-height: 100%;
  width: 100%;
  padding-inline-end: 8px;
  box-sizing: border-box;

  &:hover [data-slot="actions-area"] {
    opacity: 1;
  }
`

const Label = styled.span`
  white-space: normal;
  overflow-wrap: break-word;
`
