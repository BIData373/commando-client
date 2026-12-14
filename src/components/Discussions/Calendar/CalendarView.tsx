import styled from "@emotion/styled"
import { useState } from "react"
import { useListSources } from "../../../api/source/source"
import { TEST_IDS } from "../../../consts/test-ids"
import { CalendarRange } from "../../../functions/calendar-range"
import { useWorkspace } from "../../../providers/WorkspaceProvider"
import { CalendarToolbar } from "./CalendarToolbar"
import { DiscussionsCalendar } from "./DiscussionsCalendar"

interface CalendarViewProps {
	search: string
	onSearch(search: string): void
}

export function CalendarView({ search, onSearch }: CalendarViewProps) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()
	const { data: discussions = [] } = useListSources({ workspaceId })

	const [anchorDate, setAnchorDate] = useState(() => new Date())
	const [range, setRange] = useState(CalendarRange.MONTH)

	function handleDateChange(type: CalendarRange) {
		return (date: Date) => {
			setAnchorDate(date)
			setRange(type)
		}
	}

	return (
		<Root data-testid={TEST_IDS.discussions.calendar}>
			<CalendarToolbar
				anchorDate={anchorDate}
				range={range}
				discussions={discussions}
				search={search}
				onSearch={onSearch}
				onDateSelect={setAnchorDate}
				onWeekSelect={handleDateChange(CalendarRange.WEEK)}
				onRangeChange={setRange}
			/>

			<DiscussionsCalendar
				anchorDate={anchorDate}
				range={range}
				discussions={discussions}
				onDaySelect={handleDateChange(CalendarRange.THREE_DAYS)}
				onWeekSelect={handleDateChange(CalendarRange.WEEK)}
			/>
		</Root>
	)
}

const Root = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
`
