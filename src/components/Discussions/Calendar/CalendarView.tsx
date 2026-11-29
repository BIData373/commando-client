import styled from "@emotion/styled"
import { useState } from "react"
import { useListSources } from "../../../api/source/source"
import { CalendarRange } from "../../../functions/calendar-range"
import { useWorkspace } from "../../../providers/WorkspaceProvider"
import { CalendarToolbar } from "./CalendarToolbar"
import { DiscussionsCalendar } from "./DiscussionsCalendar"

export function CalendarView() {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()
	const { data: discussions = [] } = useListSources({ workspaceId })

	const [anchorDate, setAnchorDate] = useState(() => new Date())
	const [range, setRange] = useState(CalendarRange.MONTH)
	const [searchQuery, setSearchQuery] = useState("")

	const normalizedQuery = searchQuery.trim()
	const matchingDiscussions = discussions.filter((discussion) =>
		discussion.name.includes(normalizedQuery),
	)

	function handleDaySelect(date: Date) {
		setAnchorDate(date)
		setRange(CalendarRange.THREE_DAYS)
	}

	function handleWeekSelect(weekStart: Date) {
		setAnchorDate(weekStart)
		setRange(CalendarRange.WEEK)
	}

	return (
		<Root>
			<CalendarToolbar
				anchorDate={anchorDate}
				range={range}
				onDateSelect={setAnchorDate}
				onWeekSelect={handleWeekSelect}
				onRangeChange={setRange}
				searchQuery={searchQuery}
				onSearchChange={setSearchQuery}
			/>

			<DiscussionsCalendar
				anchorDate={anchorDate}
				range={range}
				discussions={matchingDiscussions}
				onDaySelect={handleDaySelect}
				onWeekSelect={handleWeekSelect}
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
