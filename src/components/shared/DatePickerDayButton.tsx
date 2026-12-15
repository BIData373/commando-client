import type { ComponentProps } from "react"
import type { DayButton } from "react-day-picker"
import { he as heDayPicker } from "react-day-picker/locale"
import { TEST_IDS } from "src/consts/test-ids"
import { formatIsoDate } from "src/functions/date-utils"
import { CalendarDayButton } from "../ui/calendar"

type DatePickerDayButtonProps = ComponentProps<typeof DayButton>

/** Day button with the Playwright test id, its ISO date and its state flags */
export function DatePickerDayButton(props: DatePickerDayButtonProps) {
	const { day, modifiers } = props

	return (
		<CalendarDayButton
			{...props}
			locale={heDayPicker}
			data-testid={TEST_IDS.datePicker.day}
			data-entity-id={formatIsoDate(day.date)}
			data-today={modifiers.today || undefined}
			data-outside={modifiers.outside || undefined}
			data-selected={modifiers.selected || undefined}
			data-disabled={modifiers.disabled || undefined}
		/>
	)
}
