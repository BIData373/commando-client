import { css } from "@emotion/react"
import styled from "@emotion/styled"
import FullCalendar, {
	type CalendarRef,
	type DateClickInfo,
	type DayCellInfo,
	type DayHeaderInfo,
	type EventDisplayInfo,
} from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import interactionPlugin from "@fullcalendar/react/interaction"
import heLocale from "@fullcalendar/react/locales/he"
import "@fullcalendar/react/skeleton.css"
import { useElementSize } from "@mantine/hooks"
import { eachDayOfInterval, getWeek } from "date-fns"
import { useEffect, useRef, useState } from "react"
import type { SourceDto } from "../../../api/model"
import {
	CALENDAR_VIEWS,
	CalendarRange,
	getCalendarPeriod,
	getCalendarRowCount,
	isSingleRowRange,
	WEEK_LABEL,
} from "../../../functions/calendar-range"
import { layerFill } from "../../../functions/color-utils"
import { formatIsoDate } from "../../../functions/date-utils"
import {
	buildDiscussionCalendarEvents,
	CalendarEventKind,
	type CalendarEventProps,
} from "../../../functions/discussion-calendar-events"
import { useOpenDiscussion } from "../../../hooks/useOpenDiscussion"
import { CalendarDayCellTop } from "./CalendarDayCellTop"
import { CalendarDayHeader } from "./CalendarDayHeader"
import { CalendarDiscussionChip } from "./CalendarDiscussionChip"
import { CalendarMoreLink } from "./CalendarMoreLink"

/** Stable class names injected into FullCalendar (its own classes are hashed) */
const CALENDAR_CLASS = {
	row: "discussions-calendar-row",
	headerRow: "discussions-calendar-header-row",
	dayHeader: "discussions-calendar-day-header",
	dayHeaderInner: "discussions-calendar-day-header-inner",
	dayCell: "discussions-calendar-day-cell",
	today: "discussions-calendar-today",
	event: "discussions-calendar-event",
	weekNumber: "discussions-calendar-week-number",
}

const SINGLE_ROW_HEADER_HEIGHT = 65
const DAY_CELL_PADDING = 8
/** A discussion chip (28px) plus the margin above it (4px) */
const EVENT_HEIGHT = 32

interface DiscussionsCalendarProps {
	anchorDate: Date
	range: CalendarRange
	discussions: SourceDto[]
	onDaySelect(date: Date): void
	onWeekSelect(weekStart: Date): void
}

export function DiscussionsCalendar({
	anchorDate,
	range,
	discussions,
	onDaySelect,
	onWeekSelect,
}: DiscussionsCalendarProps) {
	const { openDiscussion } = useOpenDiscussion()
	const calendarRef = useRef<CalendarRef>(null)
	const [expandedWeeks, setExpandedWeeks] = useState<number[]>([])
	// Re-renders only when the calendar's size changes
	const { ref: rootRef, height } = useElementSize()
	// The column's free height in chips, minus one slot for the "+N" toggle
	const singleRowVisiblePerDay = Math.max(
		Math.floor(
			(height - SINGLE_ROW_HEADER_HEIGHT - DAY_CELL_PADDING * 2) / EVENT_HEIGHT,
		) - 1,
		1,
	)
	const events = buildDiscussionCalendarEvents(
		discussions,
		expandedWeeks,
		range,
		singleRowVisiblePerDay,
	)
	const period = getCalendarPeriod(anchorDate, range)
	const showDateInHeader = isSingleRowRange(range)
	const rowCount = getCalendarRowCount(period, range)
	// The 3-day view is the deepest level, so its days don't react to hover or clicks
	const isDayInteractive = range !== CalendarRange.THREE_DAYS
	const linkedDates =
		range === CalendarRange.WEEK
			? eachDayOfInterval(period).map(formatIsoDate)
			: []

	const periodStart = period.start.getTime()

	useEffect(() => {
		const calendarApi = calendarRef.current?.getApi()
		const periodStartDate = new Date(periodStart)

		calendarApi?.changeView(range, periodStartDate)
		// changeView leaves FullCalendar's current date stale, and a later re-render jumps back to it
		calendarApi?.gotoDate(periodStartDate)
	}, [range, periodStart])

	function getWeekNumber(date: Date) {
		return getWeek(date)
	}

	// In single-row views today is marked on the header, the cell itself stays white
	function getDayCellClass({ isToday }: DayCellInfo) {
		return isToday && !showDateInHeader
			? `${CALENDAR_CLASS.dayCell} ${CALENDAR_CLASS.today}`
			: CALENDAR_CLASS.dayCell
	}

	function getDayHeaderClass({ isToday }: DayHeaderInfo) {
		return isToday && showDateInHeader
			? `${CALENDAR_CLASS.dayHeader} ${CALENDAR_CLASS.today}`
			: CALENDAR_CLASS.dayHeader
	}

	function renderDayHeader({ date, isToday }: DayHeaderInfo) {
		return (
			<CalendarDayHeader
				date={date}
				isToday={isToday}
				showDate={showDateInHeader}
			/>
		)
	}

	function renderDayCellTop({ date, isToday, isOther }: DayCellInfo) {
		return showDateInHeader ? null : (
			<CalendarDayCellTop
				date={date}
				isToday={isToday}
				isOutsideMonth={isOther}
			/>
		)
	}

	function toggleWeek(weekStart: number) {
		setExpandedWeeks((weeks) =>
			weeks.includes(weekStart)
				? weeks.filter((week) => week !== weekStart)
				: [...weeks, weekStart],
		)
	}

	// Day headers and day numbers (nav links)
	function handleNavLinkDayClick(date: Date) {
		onDaySelect(date)
	}

	// Week numbers (nav links)
	function handleNavLinkWeekClick(weekStart: Date) {
		onWeekSelect(weekStart)
	}

	// Anywhere else in a day cell; FullCalendar skips clicks on events
	function handleDateClick({ date }: DateClickInfo) {
		onDaySelect(date)
	}

	function renderEvent({ event, isToday }: EventDisplayInfo) {
		const eventProps = event.extendedProps as CalendarEventProps

		return eventProps.kind === CalendarEventKind.DISCUSSION ? (
			<CalendarDiscussionChip
				discussionId={eventProps.discussionId}
				title={event.title}
				isToday={isToday && !showDateInHeader}
				onOpen={() => openDiscussion(eventProps.discussionId)}
			/>
		) : (
			<CalendarMoreLink
				hiddenCount={eventProps.hiddenCount}
				isExpanded={eventProps.kind === CalendarEventKind.COLLAPSE}
				onToggle={() => toggleWeek(eventProps.weekStart)}
			/>
		)
	}

	return (
		<Root
			ref={rootRef}
			$singleRow={showDateInHeader}
			$rowCount={rowCount}
			$linkedDates={linkedDates}
			$dayInteractive={isDayInteractive}
		>
			<FullCalendar
				ref={calendarRef}
				plugins={[dayGridPlugin, interactionPlugin]}
				navLinks={isDayInteractive}
				navLinkDayClick={handleNavLinkDayClick}
				navLinkWeekClick={handleNavLinkWeekClick}
				dateClick={isDayInteractive ? handleDateClick : undefined}
				locale={heLocale}
				views={CALENDAR_VIEWS}
				initialView={range}
				initialDate={period.start}
				events={events}
				eventOrder={"order"}
				height="100%"
				firstDay={0}
				weekNumbers
				weekNumberCalculation={getWeekNumber}
				dayHeaderRowClass={CALENDAR_CLASS.headerRow}
				dayRowClass={CALENDAR_CLASS.row}
				dayHeaderClass={getDayHeaderClass}
				dayHeaderInnerClass={CALENDAR_CLASS.dayHeaderInner}
				dayHeaderContent={renderDayHeader}
				dayCellClass={getDayCellClass}
				dayCellTopContent={renderDayCellTop}
				eventClass={CALENDAR_CLASS.event}
				eventContent={renderEvent}
				inlineWeekNumberClass={CALENDAR_CLASS.weekNumber}
				weekNumberFormat={{ week: "numeric" }}
			/>
		</Root>
	)
}

/**
 * In single-row views a day's header and column react together: hovering or pressing either one
 * colors both. They sit in separate rows, so they're linked through their shared data-date.
 */
function getLinkedDayStateStyles(date: string) {
	const day = `[data-date="${date}"]`
	const header = `.${CALENDAR_CLASS.dayHeader}${day}`
	const todayHeader = `.${CALENDAR_CLASS.dayHeader}.${CALENDAR_CLASS.today}${day}`

	return css`
	&:has(${day}:hover) ${day} {
	  background: var(--Components-Dropdown-Global-controlItemBgHover);
	}

	&:has(${day}:active) ${day} {
	  background: var(--button-hover);
	}

	/* In Figma the header sits on the column, so its translucent fill is layered twice */
	&:has(${day}:hover) ${header} {
	  background: ${layerFill("var(--Components-Dropdown-Global-controlItemBgHover)", "var(--Components-Dropdown-Global-controlItemBgHover)")};
	}

	&:has(${day}:active) ${header} {
	  background: ${layerFill("var(--button-hover)", "var(--button-hover)")};
	}

	&:has(${day}:hover) ${todayHeader} {
	  background: var(--Colors-Base-Purple-2);
	}

	&:has(${day}:active) ${todayHeader} {
	  background: var(--Colors-Base-Purple-3);
	}
  `
}

interface RootProps {
	$singleRow: boolean
	$rowCount: number
	$linkedDates: string[]
	$dayInteractive: boolean
}

const Root = styled.div<RootProps>`
  container-type: size;
  flex: 1;
  min-height: 0;
  border: 1px solid var(--colors-base-neutral-11);
  border-radius: 8px;
  background: var(--background);
  overflow: hidden;

  & * {
    overflow-anchor: none;
  }

  /*
   * Grid lines follow FullCalendar's own split: rows draw the horizontal lines, cells the
   * vertical ones. Its border utilities (!important) remove the duplicated edges.
   */
  .${CALENDAR_CLASS.row},
  .${CALENDAR_CLASS.dayCell} {
    border-style: solid;
    border-width: 1px;
    border-color: var(--colors-base-neutral-11);
}

  /*
   * One line under the whole heading row, drawn as a shadow since FullCalendar forces the
   * header row's bottom border to 0. Lines between headings only in single-row views.
   */
  .${CALENDAR_CLASS.headerRow} {
    box-shadow: inset 0 -1px 0 var(--colors-base-neutral-11);
  }

  ${({ $singleRow }) =>
		$singleRow &&
		`
  .${CALENDAR_CLASS.headerRow} {
      height: ${SINGLE_ROW_HEADER_HEIGHT}px;
    }

  .${CALENDAR_CLASS.dayHeader} {
      border-style: solid;
      border-width: 1px;
      border-color: var(--colors-base-neutral-11);
    }

    /*
     * The day's nav link sits on a shrink-wrapped inner element inside a wrapper div, both in
     * column flex boxes. Stretching both across the header makes the whole header clickable.
     */
    .${CALENDAR_CLASS.dayHeader} > div {
      align-self: stretch;
      flex-grow: 1;
    }

    .${CALENDAR_CLASS.dayHeaderInner} {
      flex-grow: 1;
    }
  `}

  /*
   * Each week row keeps its share of the calendar height, so an expanded week grows the grid
   * and scrolls it instead of squeezing the other weeks.
   */
  ${({ $singleRow, $rowCount }) =>
		!$singleRow &&
		css`
    .${CALENDAR_CLASS.headerRow} {
      height: 38px;
    }

    /* FullCalendar has no week-number header cell in day grids, so the heading is drawn here */
    .${CALENDAR_CLASS.headerRow}::before {
		content: "${WEEK_LABEL}";
		flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      border-inline-end: 1px solid var(--colors-base-neutral-11);
      font-size: var(--fs-btn);
      line-height: 22px;
      color: var(--text-color);
    }

    /*
     * A basis, not min-height: an explicit min-height would drop the content-based minimum and
	* let an expanded week's discussions overflow its row. !important beats FullCalendar's inline
	* flex-basis.
     */
	.${CALENDAR_CLASS.row} {
      flex-basis: calc((100cqh - 38px) / ${$rowCount}) !important;
      flex-shrink: 0;
    }
  `}

  .${CALENDAR_CLASS.dayCell} {
    padding: ${DAY_CELL_PADDING}px !important;
    /* !important beats FullCalendar's min-height: 0 !important on cells */
    min-height: 162px !important;
  }

  .${CALENDAR_CLASS.today} {
    background: var(--Colors-Base-Purple-1);
  }

  ${({ $dayInteractive, $singleRow }) =>
		$dayInteractive &&
		css`
    .${CALENDAR_CLASS.dayCell} {
      cursor: pointer;

      &:hover {
        background: var(--card-background);
      }

      &:active {
        background: var(--button-hover);
      }
    }

    /* Only single-row headers show a date, so only they select a day */
    ${
			$singleRow &&
			css`
      .${CALENDAR_CLASS.dayHeader} {
        cursor: pointer;
      }
    `
		}

    .${CALENDAR_CLASS.dayCell}.${CALENDAR_CLASS.today},
    .${CALENDAR_CLASS.dayHeader}.${CALENDAR_CLASS.today} {
      &:hover {
        background: var(--Colors-Base-Purple-2);
      }

      &:active {
        background: var(--Colors-Base-Purple-3);
      }
    }
  `}

  ${({ $linkedDates }) => $linkedDates.map(getLinkedDayStateStyles)}

.${CALENDAR_CLASS.event} {
    margin-block-start: 4px;
    border: none;
    background: none;
  }

  /* The week number is the row's first item, so in RTL it forms the rightmost column */
  .${CALENDAR_CLASS.weekNumber} {
    flex-shrink: 0;
    width: 48px;
    padding-block-start: 8px;
    border-inline-end: 1px solid var(--colors-base-neutral-11);
    font-size: var(--fs-btn);
    line-height: 22px;
    color: var(--text-color);
    text-align: center;
    cursor: pointer;

    &:hover {
      background: var(--Components-Dropdown-Global-controlItemBgHover);
    }

    &:active {
      background: var(--button-hover);
    }
  }
`
