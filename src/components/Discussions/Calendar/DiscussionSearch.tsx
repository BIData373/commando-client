import styled from "@emotion/styled"
import { orderBy } from "lodash"
import { type MouseEvent, useState } from "react"
import type { SourceDto } from "../../../api/model"
import { TEST_IDS } from "../../../consts/test-ids"
import { formatDateShort } from "../../../functions/date-utils"
import EllipsisTooltip from "../../shared/EllipsisTooltip"
import HighlightMatch from "../../shared/HighlightMatch"
import SearchInput from "../../shared/SearchInput"
import { Popover, PopoverAnchor, PopoverContent } from "../../ui/popover"

/** Discussions whose name or dd/mm/yy date contains the query, newest date first */
function searchDiscussions(
	discussions: SourceDto[],
	query: string,
): SourceDto[] {
	const normalizedQuery = query.trim().toLowerCase()
	const matches = discussions.filter(
		({ name, date }) =>
			name.toLowerCase().includes(normalizedQuery) ||
			(date !== null && formatDateShort(date).includes(normalizedQuery)),
	)

	return orderBy(matches, "date", "desc")
}

interface DiscussionSearchProps {
	discussions: SourceDto[]
}

/** Search field with a suggestions list; it never filters the calendar itself */
export function DiscussionSearch({ discussions }: DiscussionSearchProps) {
	const [query, setQuery] = useState("")
	const [isListOpen, setIsListOpen] = useState(false)
	const isOpen = isListOpen && query.trim() !== ""
	const suggestions = isOpen ? searchDiscussions(discussions, query) : []

	function handleQueryChange(value: string) {
		setQuery(value)
		setIsListOpen(true)
	}

	function openList() {
		setIsListOpen(true)
	}

	function closeList() {
		setIsListOpen(false)
	}

	// Keeps focus in the input, so its blur doesn't close the list before the click lands
	function keepInputFocus(event: MouseEvent) {
		event.preventDefault()
	}

	function preventAutoFocus(event: Event) {
		event.preventDefault()
	}

	return (
		<Popover open={isOpen} onOpenChange={setIsListOpen}>
			<PopoverAnchor asChild>
				<Anchor>
					<SearchInput
						testId={TEST_IDS.discussions.search}
						placeholder="חפש דיון"
						value={query}
						onChange={handleQueryChange}
						onFocus={openList}
						onBlur={closeList}
					/>
				</Anchor>
			</PopoverAnchor>

			<Suggestions
				data-testid={TEST_IDS.discussions.searchSuggestions}
				align="start"
				sideOffset={4}
				onOpenAutoFocus={preventAutoFocus}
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
							onClick={closeList}
						>
							<SuggestionName tooltip={name}>
								<HighlightMatch text={name} query={query} />
							</SuggestionName>
							{date && (
								<SuggestionDate>
									<HighlightMatch text={formatDateShort(date)} query={query} />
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
