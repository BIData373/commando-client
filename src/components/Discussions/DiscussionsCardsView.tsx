import styled from "@emotion/styled"
import { useElementSize, useMergedRef } from "@mantine/hooks"
import { useVirtualizer } from "@tanstack/react-virtual"
import { useRef } from "react"
import { TEST_IDS } from "src/consts/test-ids"
import { DiscussionGroupHeader } from "./DiscussionGroupHeader"
import { DiscussionsCardsLine } from "./DiscussionsCardsLine"
import {
	buildDiscussionRows,
	type DiscussionRow,
	getColumnCount,
} from "./discussion-rows"
import type { DiscussionGroup, DiscussionGroupKey } from "./group-discussions"

const ESTIMATED_ROW_HEIGHT: Record<DiscussionRow["type"], number> = {
	header: 44,
	cards: 170,
}
const VIRTUAL_OVERSCAN = 4
// Leaves room for the cards' hover shadow at the edges of the scroll area
const LIST_PADDING = 4

interface DiscussionsCardsViewProps {
	groups: DiscussionGroup[]
	collapsedGroups: DiscussionGroupKey[]
	onToggleGroup(key: DiscussionGroupKey): void
}

export function DiscussionsCardsView({
	groups,
	collapsedGroups,
	onToggleGroup,
}: DiscussionsCardsViewProps) {
	const scrollRef = useRef<HTMLDivElement>(null)
	const { ref: sizeRef, width } = useElementSize<HTMLDivElement>()
	const mergedRef = useMergedRef(scrollRef, sizeRef)

	const rows = buildDiscussionRows(
		groups,
		collapsedGroups,
		getColumnCount(width),
	)

	const virtualizer = useVirtualizer({
		count: rows.length,
		getScrollElement: () => scrollRef.current,
		estimateSize: (index) => ESTIMATED_ROW_HEIGHT[rows[index].type],
		overscan: VIRTUAL_OVERSCAN,
		paddingStart: LIST_PADDING,
		paddingEnd: LIST_PADDING,
		getItemKey: (index) => rows[index].key,
	})

	const virtualItems = virtualizer.getVirtualItems()
	const paddingTop = virtualItems.at(0)?.start ?? 0
	const paddingBottom =
		virtualizer.getTotalSize() - (virtualItems.at(-1)?.end ?? 0)

	function renderRow(row: DiscussionRow) {
		return row.type === "cards" ? (
			<DiscussionsCardsLine discussions={row.discussions} />
		) : (
			<DiscussionGroupHeader
				groupKey={row.groupKey}
				title={row.title}
				count={row.count}
				collapsed={row.collapsed}
				onToggle={onToggleGroup}
			/>
		)
	}

	return (
		<ScrollArea
			ref={mergedRef}
			data-scroll-restoration-id="discussions-cards"
			data-testid={TEST_IDS.discussions.cardsView}
		>
			<Spacer $height={paddingTop} />
			{virtualItems.map(({ key, index }) => (
				<RowSlot
					key={key}
					data-index={index}
					ref={virtualizer.measureElement}
					$gapAfter={rows[index].gapAfter}
				>
					{renderRow(rows[index])}
				</RowSlot>
			))}
			<Spacer $height={paddingBottom} />
		</ScrollArea>
	)
}

const ScrollArea = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
`

const Spacer = styled.div<{ $height: number }>`
  height: ${({ $height }) => $height}px;
`

const RowSlot = styled.div<{ $gapAfter: number }>`
  padding-block-end: ${({ $gapAfter }) => $gapAfter}px;
`
