import styled from "@emotion/styled"
import { eachYearOfInterval, format, setMonth, setYear } from "date-fns"
import { he } from "date-fns/locale"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useDayPicker } from "react-day-picker"
import { TEST_IDS } from "../../../consts/test-ids"
import {
	type CalendarPickerOption,
	CalendarPickerSelect,
} from "./CalendarPickerSelect"

const MONTH_OPTIONS: CalendarPickerOption[] = Array.from(
	{ length: 12 },
	(_, month) => ({
		value: month,
		label: format(new Date(2000, month, 1), "LLLL", { locale: he }),
	}),
)

function getYearOptions(start: Date, end: Date): CalendarPickerOption[] {
	return eachYearOfInterval({ start, end }).map((date) => {
		const year = date.getFullYear()
		return { value: year, label: String(year) }
	})
}

/**
 * Date-picker header: month arrows around month and year lists.
 * The year list follows the picker's `startMonth`/`endMonth`.
 */
export function CalendarPickerNav() {
	const { months, goToMonth, previousMonth, nextMonth, dayPickerProps } =
		useDayPicker()
	const displayedMonth = months[0].date
	const yearOptions = getYearOptions(
		dayPickerProps.startMonth ?? displayedMonth,
		dayPickerProps.endMonth ?? displayedMonth,
	)

	function handlePreviousMonth() {
		if (previousMonth) goToMonth(previousMonth)
	}

	function handleNextMonth() {
		if (nextMonth) goToMonth(nextMonth)
	}

	function handleMonthChange(month: number) {
		goToMonth(setMonth(displayedMonth, month))
	}

	function handleYearChange(year: number) {
		goToMonth(setYear(displayedMonth, year))
	}

	return (
		<Root>
			<ArrowButton
				type="button"
				disabled={!previousMonth}
				onClick={handlePreviousMonth}
			>
				<ChevronRight size={24} />
			</ArrowButton>

			<Selects>
				<CalendarPickerSelect
					options={MONTH_OPTIONS}
					value={displayedMonth.getMonth()}
					onChange={handleMonthChange}
					width={90}
					testId={TEST_IDS.discussions.calendarPickerMonth}
				/>
				<CalendarPickerSelect
					options={yearOptions}
					value={displayedMonth.getFullYear()}
					onChange={handleYearChange}
					width={76}
					testId={TEST_IDS.discussions.calendarPickerYear}
				/>
			</Selects>

			<ArrowButton
				type="button"
				disabled={!nextMonth}
				onClick={handleNextMonth}
			>
				<ChevronLeft size={24} />
			</ArrowButton>
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-block: 8px;
  padding-inline: 4px;
  border-block-end: 1px solid var(--line);
`

const Selects = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const ArrowButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-color-2);
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--button-hover);
  }

  &:disabled {
    color: var(--Text-color-text-placeholder);
    cursor: default;
  }
`
