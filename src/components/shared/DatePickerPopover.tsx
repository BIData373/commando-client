import styled from "@emotion/styled"
import { Popover } from "radix-ui"
import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import type { CustomComponents } from "react-day-picker"
import { TEST_IDS } from "src/consts/test-ids"
import type { DatePickerValue } from "src/utils/date-utils"
import DatePicker, { type CalendarMode } from "./DatePicker"

// ─── Types ──────────────────────────────────────────────────────────────────

export interface DatePickerSlotProps {
	value: DatePickerValue | undefined
	onChange: (value: DatePickerValue | undefined) => void
	onClose: () => void
	onConfirm: () => void
}

interface DatePickerPopoverProps {
	mode: CalendarMode
	triggerButton: (props: DatePickerSlotProps) => ReactNode
	header?: (props: DatePickerSlotProps) => ReactNode
	footer?: (props: DatePickerSlotProps) => ReactNode
	hasConfirm?: boolean
	onChange?: (value: DatePickerValue | undefined) => void
	open?: boolean
	value?: DatePickerValue
	align?: "start" | "center" | "end"
	side?: "top" | "right" | "bottom" | "left"
	sideOffset?: number
	showWeekNumber?: boolean
	nav?: CustomComponents["Nav"]
	fixedWeeks?: boolean
	startMonth?: Date
	endMonth?: Date
	testId?: string
}

// ─── Component ──────────────────────────────────────────────────────────────

function DatePickerPopover({
	mode,
	triggerButton,
	header,
	footer,
	hasConfirm = false,
	onChange,
	open: controlledOpen,
	value: initialValue,
	align = "end",
	side,
	sideOffset = 8,
	showWeekNumber,
	nav,
	fixedWeeks,
	startMonth,
	endMonth,
	testId = TEST_IDS.datePicker.popover,
}: DatePickerPopoverProps) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
	const [value, setValue] = useState<DatePickerValue | undefined>(initialValue)

	useEffect(() => {
		setValue(initialValue)
	}, [initialValue])

	const open = controlledOpen ?? uncontrolledOpen

	function handleOpenChange(next: boolean) {
		setUncontrolledOpen(next)
		if (!next && hasConfirm) {
			setValue(initialValue)
		}
	}

	function handleSelect(newValue: DatePickerValue | undefined) {
		setValue(newValue)
		if (!hasConfirm) {
			onChange?.(newValue)
		}
	}

	const slotProps: DatePickerSlotProps = {
		value,
		onChange: setValue,
		onClose: () => handleOpenChange(false),
		onConfirm: () => {
			onChange?.(value)
			setUncontrolledOpen(false)
		},
	}

	return (
		<Popover.Root open={open} onOpenChange={handleOpenChange}>
			<Popover.Trigger asChild>{triggerButton(slotProps)}</Popover.Trigger>
			<Popover.Portal>
				<PopoverContent
					data-testid={testId}
					data-lang="he"
					align={align}
					side={side}
					sideOffset={sideOffset}
				>
					{header && <HeaderSection>{header(slotProps)}</HeaderSection>}

					<CalendarSection>
						<DatePicker
							mode={mode}
							selected={value}
							showWeekNumber={showWeekNumber}
							nav={nav}
							fixedWeeks={fixedWeeks}
							startMonth={startMonth}
							endMonth={endMonth}
							onSelect={handleSelect}
						/>
					</CalendarSection>

					{footer?.(slotProps)}
				</PopoverContent>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default DatePickerPopover

// ─── Styled ─────────────────────────────────────────────────────────────────

const PopoverContent = styled(Popover.Content)`
  background: var(--background);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 16px;
  box-shadow: var(--shadow-popover);
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 340px;
  z-index: var(--z-dropdown);
`

const HeaderSection = styled.div`
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line);
`

const CalendarSection = styled.div`
  padding: 0;
`
