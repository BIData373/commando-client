import styled from "@emotion/styled"
import { ChevronDown } from "lucide-react"
import { TEST_IDS } from "../../../consts/test-ids"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../../ui/dropdown-menu"

export interface CalendarPickerOption {
	value: number
	label: string
}

interface CalendarPickerSelectProps {
	testId: string
	options: CalendarPickerOption[]
	value: number
	onChange(value: number): void
	width: number
}

export function CalendarPickerSelect({
	testId,
	options,
	value,
	onChange,
	width,
}: CalendarPickerSelectProps) {
	const selectedLabel = options.find((option) => option.value === value)?.label

	return (
		<DropdownMenu>
			<Trigger data-testid={testId} $width={width}>
				{selectedLabel}
				<ChevronDown size={16} />
			</Trigger>

			<OptionList align="center" sideOffset={4} $width={width}>
				{options.map((option) => (
					<Option
						key={option.value}
						data-testid={TEST_IDS.discussions.calendarPickerOption}
						data-entity-id={option.value}
						$selected={option.value === value}
						onSelect={() => onChange(option.value)}
					>
						{option.label}
					</Option>
				))}
			</OptionList>
		</DropdownMenu>
	)
}

const Trigger = styled(DropdownMenuTrigger)<{ $width: number }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: ${({ $width }) => $width}px;
  height: 32px;
  padding-inline: 8px;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  background: var(--background);
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color);
  white-space: nowrap;
  cursor: pointer;

  &:hover,
  &[data-state='open'] {
    border-color: var(--primary);
    color: var(--primary);
  }
`

const OptionList = styled(DropdownMenuContent)<{ $width: number }>`
  direction: rtl;
  width: ${({ $width }) => $width}px;
  min-width: 0;
  padding: 4px;
  border: none;
  border-radius: 8px;
  box-shadow: var(--boxShadowSecondary);
  z-index: var(--z-dropdown);
`

const Option = styled(DropdownMenuItem)<{ $selected: boolean }>`
  justify-content: center;
  height: 32px;
  padding-inline: 12px;
  border-radius: 4px;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color);
  font-weight: ${({ $selected }) => ($selected ? 500 : 400)};
  background: ${({ $selected }) => ($selected ? "var(--selected-item)" : "transparent")};
  cursor: pointer;

  &:focus {
    background: ${({ $selected }) => ($selected ? "var(--selected-item)" : "var(--button-hover)")};
  }
`
