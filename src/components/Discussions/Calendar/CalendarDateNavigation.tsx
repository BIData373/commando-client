import styled from "@emotion/styled"
import { Calendar1, ChevronLeft, ChevronRight } from "lucide-react"
import { TEST_IDS } from "../../../consts/test-ids"
import {
	type CalendarRange,
	formatCalendarPeriodLabel,
	getCalendarPeriod,
	isDateInPeriod,
	shiftAnchorDate,
} from "../../../functions/calendar-range"
import { formatHebrewMonthRange } from "../../../functions/hebrew-date-utils"
import type { DatePickerValue } from "../../../utils/date-utils"
import { CalendarMode } from "../../shared/DatePicker"
import DatePickerPopover from "../../shared/DatePickerPopover"
import { TasksDatePickerFooter } from "../../shared/TasksDatePicker/TasksPickerFooter"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../ui/tooltip"
import { CalendarPickerNav } from "./CalendarPickerNav"

const PICKER_YEARS_AROUND_CURRENT = 3

interface CalendarDateNavigationProps {
	anchorDate: Date
	range: CalendarRange
	onDateSelect: (date: Date) => void
	onWeekSelect: (weekStart: Date) => void
}

export function CalendarDateNavigation({
	anchorDate,
	range,
	onDateSelect,
	onWeekSelect,
}: CalendarDateNavigationProps) {
	const period = getCalendarPeriod(anchorDate, range)
	const showTodayButton = !isDateInPeriod(new Date(), period)
	const currentYear = new Date().getFullYear()
	const pickerStartMonth = new Date(
		currentYear - PICKER_YEARS_AROUND_CURRENT,
		0,
	)
	const pickerEndMonth = new Date(currentYear + PICKER_YEARS_AROUND_CURRENT, 11)

	function handlePrevious() {
		onDateSelect(shiftAnchorDate(anchorDate, range, -1))
	}

	function handleNext() {
		onDateSelect(shiftAnchorDate(anchorDate, range, 1))
	}

	function handleToday() {
		onDateSelect(new Date())
	}

	function handleDateConfirm(value: DatePickerValue | undefined) {
		if (value instanceof Date) {
			onDateSelect(value)
		} else if (value?.from) {
			onWeekSelect(value.from)
		}
	}

	return (
		<Root>
			<MonthNavigation>
				<ArrowButton
					data-testid={TEST_IDS.discussions.calendarPrevious}
					onClick={handlePrevious}
				>
					<ChevronRight size={16} />
				</ArrowButton>

				<DatePickerPopover
					mode={CalendarMode.Single}
					value={anchorDate}
					hasConfirm
					onChange={handleDateConfirm}
					align="center"
					nav={CalendarPickerNav}
					fixedWeeks={false}
					startMonth={pickerStartMonth}
					endMonth={pickerEndMonth}
					testId={TEST_IDS.discussions.calendarDatePicker}
					triggerButton={() => (
						<MonthLabel
							type="button"
							data-testid={TEST_IDS.discussions.calendarDateTrigger}
						>
							<GregorianLabel>
								{formatCalendarPeriodLabel(anchorDate, range, period)}
							</GregorianLabel>
							<span>{formatHebrewMonthRange(period)}</span>
						</MonthLabel>
					)}
					footer={(slotProps) => <TasksDatePickerFooter slots={slotProps} />}
				/>

				<ArrowButton
					data-testid={TEST_IDS.discussions.calendarNext}
					onClick={handleNext}
				>
					<ChevronLeft size={16} />
				</ArrowButton>
			</MonthNavigation>

			{showTodayButton && (
				<Tooltip>
					<TooltipTrigger asChild>
						<TodayButton
							data-testid={TEST_IDS.discussions.calendarToday}
							onClick={handleToday}
						>
							<Calendar1 size={18} />
						</TodayButton>
					</TooltipTrigger>
					<TooltipContent>חזור להיום</TooltipContent>
				</Tooltip>
			)}
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const MonthNavigation = styled.div`
  display: flex;
  align-items: center;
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

  &:hover {
    background: var(--button-hover);
  }
`

const TodayButton = styled(ArrowButton)`
  width: 40px;
  height: 40px;
  border-radius: 8px;
`

const MonthLabel = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 32px;
  padding-inline: 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  font-size: var(--fs-base);
  line-height: 24px;
  color: var(--text-color);
  white-space: nowrap;
  cursor: pointer;

  &:hover,
  &[data-state='open'] {
    background: var(--button-hover);
  }
`

const GregorianLabel = styled.span`
  font-weight: 500;
`
