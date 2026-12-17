import styled from "@emotion/styled"
import { useNavigate, useSearch } from "@tanstack/react-router"
import { formatISO, parseISO, startOfDay } from "date-fns"
import { useListSources } from "../../../api/source/source"
import { TEST_IDS } from "../../../consts/test-ids"
import { CalendarRange } from "../../../functions/calendar-range"
import { useWorkspace } from "../../../providers/WorkspaceProvider"
import { CalendarToolbar } from "./CalendarToolbar"
import { DiscussionsCalendar } from "./DiscussionsCalendar"

export function CalendarView() {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()
	const { data: discussions = [] } = useListSources({ workspaceId })

	// Selected separately so changing the search query doesn't re-render the calendar
	const date = useSearch({
		from: "/workspace/$urlName/discussions/_list",
		select: (search) => search.date,
	})
	const range = useSearch({
		from: "/workspace/$urlName/discussions/_list",
		select: (search) => search.range ?? CalendarRange.MONTH,
	})
	const navigate = useNavigate({ from: "/workspace/$urlName/discussions/" })
	// Day precision keeps the anchor stable between renders
	const anchorDate = date ? parseISO(date) : startOfDay(new Date())

	// Replaced, not pushed: moving through the calendar is not a step to go back to
	function updateCalendar(nextDate: Date, nextRange: CalendarRange) {
		navigate({
			search: (prev) => ({
				...prev,
				date: formatISO(nextDate, { representation: "date" }),
				range: nextRange,
			}),
			replace: true,
			viewTransition: false,
		})
	}

	function setAnchorDate(nextDate: Date) {
		updateCalendar(nextDate, range)
	}

	function setRange(nextRange: CalendarRange) {
		updateCalendar(anchorDate, nextRange)
	}

	function handleDateChange(type: CalendarRange) {
		return (nextDate: Date) => {
			updateCalendar(nextDate, type)
		}
	}

	return (
		<Root data-testid={TEST_IDS.discussions.calendar}>
			<CalendarToolbar
				anchorDate={anchorDate}
				range={range}
				discussions={discussions}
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
