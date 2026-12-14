import styled from "@emotion/styled"
import { TEST_IDS } from "../../../consts/test-ids"
import { CalendarToolbar } from "./CalendarToolbar"
import { DiscussionsCalendar } from "./DiscussionsCalendar"

export function CalendarView() {
	return (
		<Root data-testid={TEST_IDS.discussions.calendar}>
			<CalendarToolbar />
			<DiscussionsCalendar />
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
