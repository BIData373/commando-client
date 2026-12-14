import styled from "@emotion/styled"
import { TEST_IDS } from "../../../consts/test-ids"
import { CalendarDateNavigation } from "./CalendarDateNavigation"
import { CalendarRangeSelector } from "./CalendarRangeSelector"
import { DiscussionSearch } from "./DiscussionSearch"

export function CalendarToolbar() {
	return (
		<Root data-testid={TEST_IDS.discussions.calendarToolbar}>
			<CalendarDateNavigation />

			<EndGroup>
				<DiscussionSearch />
				<CalendarRangeSelector />
			</EndGroup>
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
`

const EndGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`
