import { useNavigate, useSearch } from "@tanstack/react-router"
import { formatISO, parseISO, startOfDay } from "date-fns"
import { CalendarRange } from "../functions/calendar-range"

/**
 * The discussions list's state, kept in the URL so "back" from a discussion returns to it.
 * Read and set where it's used, instead of passing it down. Updates replace the history
 * entry: moving through the list is not a step to go back to.
 */
export function useDiscussionsSearch() {
	const params = useSearch({ from: "/workspace/$urlName/discussions/_list" })
	const navigate = useNavigate({ from: "/workspace/$urlName/discussions/" })

	function updateSearch(patch: Partial<typeof params>) {
		navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true })
	}

	function setSearch(search: string) {
		updateSearch({ search: search || undefined })
	}

	return { ...params, search: params.search ?? "", updateSearch, setSearch }
}

/** The calendar's anchor date and range, from the URL. */
export function useDiscussionsCalendar() {
	const {
		date,
		range = CalendarRange.MONTH,
		updateSearch,
	} = useDiscussionsSearch()
	// Day precision keeps the anchor stable between renders
	const anchorDate = date ? parseISO(date) : startOfDay(new Date())

	function showDate(nextDate: Date, nextRange: CalendarRange = range) {
		updateSearch({
			date: formatISO(nextDate, { representation: "date" }),
			range: nextRange,
		})
	}

	function setRange(nextRange: CalendarRange) {
		showDate(anchorDate, nextRange)
	}

	return { anchorDate, range, showDate, setRange }
}
