import styled from "@emotion/styled"
import { TEST_IDS } from "../../../consts/test-ids"
import { formatIsoDate } from "../../../functions/date-utils"
import { formatHebrewDayOfMonth } from "../../../functions/hebrew-date-utils"

interface CalendarDayCellTopProps {
	date: Date
	isToday: boolean
	isOutsideMonth: boolean
}

export function CalendarDayCellTop({
	date,
	isToday,
	isOutsideMonth,
}: CalendarDayCellTopProps) {
	return (
		<Root
			data-testid={TEST_IDS.discussions.calendarDayCell}
			data-entity-id={formatIsoDate(date)}
			data-today={isToday || undefined}
			data-outside={isOutsideMonth || undefined}
			$isToday={isToday}
			$isOutsideMonth={isOutsideMonth}
		>
			<span>{date.getDate()}</span>
			<HebrewDate>{formatHebrewDayOfMonth(date)}</HebrewDate>
		</Root>
	)
}

const Root = styled.div<{ $isToday: boolean; $isOutsideMonth: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  font-size: var(--fs-btn);
  line-height: 22px;
  white-space: nowrap;
  color: ${({ $isToday }) => ($isToday ? "var(--Colors-Base-Purple-6)" : "var(--text-color-2)")};
  opacity: ${({ $isOutsideMonth }) => ($isOutsideMonth ? 0.45 : 1)};
`

const HebrewDate = styled.span`
  opacity: 0.65;
`
