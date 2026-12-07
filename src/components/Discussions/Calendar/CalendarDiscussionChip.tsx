import styled from "@emotion/styled"
import type { KeyboardEvent } from "react"
import { TEST_IDS } from "../../../consts/test-ids"
import { layerFill } from "../../../functions/color-utils"
import EllipsisTooltip from "../../shared/EllipsisTooltip"

interface CalendarDiscussionChipProps {
	discussionId: string
	title: string
	isToday: boolean
	onOpen(): void
}

export function CalendarDiscussionChip({
	discussionId,
	title,
	isToday,
	onOpen,
}: CalendarDiscussionChipProps) {
	function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault()
			onOpen()
		}
	}

	return (
		<Root
			role="button"
			tabIndex={0}
			data-testid={TEST_IDS.discussions.calendarChip}
			data-entity-id={discussionId}
			$isToday={isToday}
			onClick={onOpen}
			onKeyDown={handleKeyDown}
		>
			<EllipsisTooltip tooltip={title}>{title}</EllipsisTooltip>
		</Root>
	)
}

const Root = styled.div<{ $isToday: boolean }>`
  width: 100%;
  height: 28px;
  padding-block: 2px;
  padding-inline: 8px;
  border: 1px solid var(--colors-base-neutral-11);
  border-radius: 4px;
  background: ${({ $isToday }) => ($isToday ? "var(--background)" : "var(--card-background)")};
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
  text-align: start;
  cursor: pointer;

  /* On today's purple cell, state fills sit over white so the purple doesn't show through */
  &:hover {
    background: ${({ $isToday }) =>
			$isToday
				? layerFill(
						"var(--Components-Dropdown-Global-controlItemBgHover)",
						"var(--background)",
					)
				: "var(--button-hover)"};
  }

  &:active {
    background: ${({ $isToday }) =>
			$isToday
				? layerFill(
						"var(--Background-color-bg-text-active)",
						"var(--background)",
					)
				: "var(--Background-color-bg-text-active)"};
  }
`
