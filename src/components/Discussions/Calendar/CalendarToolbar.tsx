import styled from "@emotion/styled"
import type { SourceDto } from "../../../api/model"
import { TEST_IDS } from "../../../consts/test-ids"
import type { CalendarRange } from "../../../functions/calendar-range"
import { CalendarDateNavigation } from "./CalendarDateNavigation"
import { CalendarRangeSelector } from "./CalendarRangeSelector"
import { DiscussionSearch } from "./DiscussionSearch"

interface CalendarToolbarProps {
	anchorDate: Date
	range: CalendarRange
	discussions: SourceDto[]
	search: string
	onSearch(search: string): void
	onDateSelect(date: Date): void
	onWeekSelect(weekStart: Date): void
	onRangeChange(range: CalendarRange): void
}

export function CalendarToolbar({
	anchorDate,
	range,
	discussions,
	search,
	onSearch,
	onDateSelect,
	onWeekSelect,
	onRangeChange,
}: CalendarToolbarProps) {
	return (
		<Root data-testid={TEST_IDS.discussions.calendarToolbar}>
			<CalendarDateNavigation
				anchorDate={anchorDate}
				range={range}
				onDateSelect={onDateSelect}
				onWeekSelect={onWeekSelect}
			/>

			<EndGroup>
				<DiscussionSearch
					discussions={discussions}
					query={search}
					onQueryChange={onSearch}
				/>
				<CalendarRangeSelector range={range} onRangeChange={onRangeChange} />
			</EndGroup>
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
`

const EndGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`
