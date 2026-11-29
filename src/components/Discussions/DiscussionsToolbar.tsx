import styled from "@emotion/styled"
import { TbChevronDown, TbFilter2 } from "react-icons/tb"
import type { TagDto } from "src/api/model"
import { TEST_IDS } from "src/consts/test-ids"
import {
	EMPTY_FILTER_LABEL,
	EMPTY_FILTER_VALUE,
} from "src/functions/empty-filter"
import { FilterDropdown, type FilterOption } from "../shared/FilterDropdown"
import SearchInput from "../shared/SearchInput"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import type { DiscussionTagFilter } from "./filter-discussions"
import { DiscussionsSort, isDateSort } from "./group-discussions"

const SORT_OPTIONS = [
	{ value: DiscussionsSort.DATE_DESC, label: "תאריך · מהחדש לישן" },
	{ value: DiscussionsSort.DATE_ASC, label: "תאריך · מהישן לחדש" },
	{ value: DiscussionsSort.NAME_ASC, label: "שם הדיון · א׳–ת׳" },
	{ value: DiscussionsSort.NAME_DESC, label: "שם הדיון · ת׳–א׳" },
]

interface DiscussionsToolbarProps {
	count: number
	search: string
	onSearchChange: (search: string) => void
	sort: DiscussionsSort
	onSortChange: (sort: DiscussionsSort) => void
	tags: TagDto[]
	selectedTags: DiscussionTagFilter[]
	onSelectedTagsChange: (tags: DiscussionTagFilter[]) => void
}

export function DiscussionsToolbar({
	count,
	search,
	onSearchChange,
	sort,
	onSortChange,
	tags,
	selectedTags,
	onSelectedTagsChange,
}: DiscussionsToolbarProps) {
	// "(ריקים)" is offered only when there is at least one tag to filter by
	const tagOptions: FilterOption<DiscussionTagFilter>[] =
		tags.length === 0
			? []
			: [
					...tags.map((tag) => ({ value: tag.id, label: tag.name })),
					{ value: EMPTY_FILTER_VALUE, label: EMPTY_FILTER_LABEL },
				]

	return (
		<Toolbar>
			<Actions>
				<FilterDropdown
					options={tagOptions}
					activeValues={selectedTags}
					onApply={onSelectedTagsChange}
					searchable
					emptyMessage="לא נמצאו ערכים לסינון"
					testId={TEST_IDS.discussions.tagsDropdown}
				>
					<ToolbarButton
						type="button"
						data-testid={TEST_IDS.discussions.tagsButton}
						$active={selectedTags.length > 0}
					>
						{getTagsLabel(selectedTags, tagOptions)}
						<TbChevronDown size={16} />
					</ToolbarButton>
				</FilterDropdown>

				<Divider />

				<DropdownMenu dir="rtl">
					<DropdownMenuTrigger asChild>
						<ToolbarButton
							type="button"
							data-testid={TEST_IDS.discussions.sortButton}
						>
							<TbFilter2 size={16} />
							{isDateSort(sort) ? "לפי תאריך" : "לפי שם הדיון"}
							<TbChevronDown size={16} />
						</ToolbarButton>
					</DropdownMenuTrigger>
					<SortMenu align="start">
						{SORT_OPTIONS.map((option) => (
							<SortOption
								key={option.value}
								data-testid={TEST_IDS.discussions.sortOption}
								data-entity-id={option.value}
								data-selected={option.value === sort}
								onSelect={() => onSortChange(option.value)}
							>
								{option.label}
							</SortOption>
						))}
					</SortMenu>
				</DropdownMenu>

				<Counter data-testid={TEST_IDS.discussions.counter}>
					{count} דיונים
				</Counter>
			</Actions>

			<Search
				value={search}
				onChange={onSearchChange}
				placeholder="חפש דיון"
				testId={TEST_IDS.discussions.search}
			/>
		</Toolbar>
	)
}

// One tag: its name. Several: the first name and "(N+)" for the rest
function getTagsLabel(
	selectedTags: DiscussionTagFilter[],
	options: FilterOption<DiscussionTagFilter>[],
) {
	const [first, ...rest] = selectedTags
	if (first === undefined) return "תגיות"

	const firstLabel =
		options.find((option) => option.value === first)?.label ?? "תגיות"
	return rest.length > 0 ? `${firstLabel} (${rest.length}+)` : firstLabel
}

const ToolbarButton = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  max-width: 240px;
  padding-inline: 15px;
  border: 1px solid
    ${({ $active }) => ($active ? "var(--primary)" : "var(--card-border)")};
  border-radius: 9999px;
  background: var(--background);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.02);
  font-size: var(--fs-btn);
  line-height: 22px;
  color: ${({ $active }) => ($active ? "var(--primary)" : "var(--text-color-2)")};
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s;

  svg {
    flex-shrink: 0;
  }

  :hover {
    background: var(--link-bg-hover);
  }

  &[data-state="open"] {
    border-color: var(--link-visited);
    background: var(--background);
    color: var(--link-visited);
    box-shadow: 0 2px 0 0 rgba(0, 0, 0, 0.02);
  }
`

const Toolbar = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const Divider = styled.span`
  width: 1px;
  height: 20px;
  background: var(--card-border);
`

const Counter = styled.span`
  margin-inline-start: 8px;
  font-size: var(--fs-btn);
  line-height: 20px;
  color: var(--text-color);
  white-space: nowrap;
`

const Search = styled(SearchInput)`
  flex: 0 1 280px;
`

const SortMenu = styled(DropdownMenuContent)`
  display: flex;
  flex-direction: column;
  min-width: 182px;
  padding: 4px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background: #fff;
  box-shadow:
    0 6px 16px 0 rgba(0, 0, 0, 0.08),
    0 3px 6px -4px rgba(0, 0, 0, 0.12),
    0 9px 28px 8px rgba(0, 0, 0, 0.05);
  direction: rtl;
`

const SortOption = styled(DropdownMenuItem)`
  && {
    height: 32px;
    padding: 5px 12px;
    border-radius: 4px;
    font-size: var(--fs-btn);
    line-height: 22px;
    color: rgba(0, 0, 0, 0.88);
    white-space: nowrap;
    cursor: pointer;
  }

  &&[data-highlighted],
  &&:focus {
    background: rgba(0, 0, 0, 0.04);
  }

  &&[data-selected="true"] {
    background: #e6f4ff;
    font-weight: 500;
  }
`
