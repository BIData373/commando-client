import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { type MouseEvent, useRef } from "react"
import type { SourceDto } from "../../../api/model"
import { TEST_IDS } from "../../../consts/test-ids"
import { formatDateShort } from "../../../functions/date-utils"
import { searchDiscussions } from "../../../functions/source-utils"
import { useOpenDiscussion } from "../../../hooks/useOpenDiscussion"
import { useDiscussionsSearch } from "../../../providers/DiscussionsSearchProvider"
import EllipsisTooltip from "../../shared/EllipsisTooltip"
import HighlightMatch from "../../shared/HighlightMatch"
import SearchInput from "../../shared/SearchInput"
import { Popover, PopoverAnchor, PopoverContent } from "../../ui/popover"

interface DiscussionSearchProps {
	discussions: SourceDto[]
}

/** Search field with a suggestions list; it never filters the calendar itself */
export function DiscussionSearch({ discussions }: DiscussionSearchProps) {
	const { search, setSearch } = useDiscussionsSearch()
	const { openDiscussion } = useOpenDiscussion()
	const anchorRef = useRef<HTMLDivElement>(null)
	const [isListOpen, listHandlers] = useDisclosure(false)
	const isOpen = isListOpen && search.trim() !== ""
	const suggestions = isOpen ? searchDiscussions(discussions, search) : []

	function handleQueryChange(value: string) {
		setSearch(value)
		listHandlers.open()
	}

	function handleSelect(discussionId: number) {
		listHandlers.close()
		openDiscussion(discussionId)
	}

	function keepInputFocus(event: Event | MouseEvent) {
		event.preventDefault()
	}

	function ignoreAnchorInteraction(event: Event) {
		if (
			event.target instanceof Node &&
			anchorRef.current?.contains(event.target)
		) {
			event.preventDefault()
		}
	}

	return (
		<Popover open={isOpen} onOpenChange={listHandlers.set}>
			<PopoverAnchor asChild>
				<Anchor ref={anchorRef}>
					<SearchInput
						testId={TEST_IDS.discussions.search}
						placeholder="חפש דיון"
						value={search}
						onChange={handleQueryChange}
						onFocus={listHandlers.open}
						onBlur={listHandlers.close}
					/>
				</Anchor>
			</PopoverAnchor>

			<Suggestions
				data-testid={TEST_IDS.discussions.searchSuggestions}
				align="start"
				sideOffset={4}
				onOpenAutoFocus={keepInputFocus}
				onInteractOutside={ignoreAnchorInteraction}
			>
				{suggestions.length === 0 ? (
					<Empty data-testid={TEST_IDS.discussions.searchEmpty}>
						לא נמצאו דיונים תואמים
					</Empty>
				) : (
					suggestions.map(({ id, name, date }) => (
						<Suggestion
							key={id}
							type="button"
							data-testid={TEST_IDS.discussions.searchSuggestion}
							data-entity-id={id}
							onMouseDown={keepInputFocus}
							onClick={() => handleSelect(id)}
						>
							<SuggestionName tooltip={name}>
								<HighlightMatch text={name} query={search} />
							</SuggestionName>
							{date && (
								<SuggestionDate>
									<HighlightMatch text={formatDateShort(date)} query={search} />
								</SuggestionDate>
							)}
						</Suggestion>
					))
				)}
			</Suggestions>
		</Popover>
	)
}

const Anchor = styled.div`
  display: flex;
  flex: none;
  width: 280px;
`

/* Shows 8 suggestions (32px each, plus padding), then scrolls */
const Suggestions = styled(PopoverContent)`
  width: var(--radix-popover-trigger-width);
  max-height: calc(8 * 32px + 8px);
  padding: 4px;
  gap: 0;
  border-radius: 8px;
  overflow-y: auto;
  animation: none !important;
  z-index: var(--z-dropdown);
`

const Suggestion = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  width: 100%;
  height: 32px;
  padding-inline: 12px;
  border: none;
  border-radius: 4px;
  background: transparent;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
  text-align: start;
  cursor: pointer;

  &:hover {
    background: var(--link-bg-hover);
  }
`

const SuggestionName = styled(EllipsisTooltip)`
  flex: 1;
`

const SuggestionDate = styled.span`
  flex-shrink: 0;
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--text-color-400);
`

const Empty = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding-block: 5px;
  padding-inline: 12px;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-400);
  text-align: start;
`
