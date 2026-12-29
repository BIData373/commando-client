import styled from "@emotion/styled"
import { xor } from "lodash"
import { Search, X } from "lucide-react"
import { type ReactNode, useState } from "react"
import { TEST_IDS } from "src/consts/test-ids"
import { Checkbox } from "../ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { EmptyCardState } from "./EmptyCardState"

const NO_MATCH_MESSAGE = "לא נמצאו ערכים המתאימים לסנן זה"

interface FilterOption<T extends string | number> {
	value: T
	label: string
	icon?: ReactNode
	entityId?: number
}

interface FilterDropdownProps<T extends string | number> {
	options: FilterOption<T>[]
	activeValues: T[]
	onApply: (values: T[]) => void
	onOpenChange?: (open: boolean) => void
	searchable?: boolean
	searchPlaceholder?: string
	emptyTitle?: string
	emptyDescription?: string
	emptyMessage?: string
	children: ReactNode
	testId?: string
}

function FilterDropdown<T extends string | number>({
	options,
	activeValues,
	onApply,
	onOpenChange,
	searchable = false,
	searchPlaceholder = "חפש...",
	emptyTitle,
	emptyDescription,
	emptyMessage = NO_MATCH_MESSAGE,
	children,
	testId = TEST_IDS.shared.filterDropdown,
}: FilterDropdownProps<T>) {
	const [open, setOpen] = useState(false)
	const [search, setSearch] = useState("")
	const [pendingValues, setPendingValues] = useState<T[]>(activeValues)

	const isEmpty = options.length === 0

	const filteredOptions = search
		? options.filter((option) =>
				option.label.toLowerCase().includes(search.toLowerCase()),
			)
		: options

	const hasNoSearchResults = !isEmpty && filteredOptions.length === 0
	const showEmptyMessage = isEmpty || (hasNoSearchResults && !emptyTitle)

	function handleOpenChange(nextOpen: boolean) {
		if (nextOpen) {
			setPendingValues(activeValues)
			setSearch("")
		}
		setOpen(nextOpen)
		onOpenChange?.(nextOpen)
	}

	function handleToggle(value: T) {
		setPendingValues((prev) => xor(prev, [value]))
	}

	function handleApply() {
		onApply(pendingValues)
		setOpen(false)
		onOpenChange?.(false)
	}

	function handleReset() {
		setPendingValues([])
	}

	function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
		setSearch(e.target.value)
	}

	function keepInputFocus(e: React.MouseEvent) {
		e.preventDefault()
	}

	function handleClearSearch() {
		setSearch("")
	}

	return (
		<Popover open={open} onOpenChange={handleOpenChange}>
			<PopoverTrigger asChild>{children}</PopoverTrigger>

			<StyledPopoverContent data-testid={testId} align="start" sideOffset={4}>
				{searchable && !isEmpty && (
					<SearchRow>
						<SearchWrapper>
							<Search opacity={0.5} size={14} />
							<SearchField
								data-testid={TEST_IDS.shared.filterDropdownSearch}
								placeholder={searchPlaceholder}
								value={search}
								onChange={handleSearchChange}
							/>
							{search && (
								<ClearSearchButton
									type="button"
									onMouseDown={keepInputFocus}
									onClick={handleClearSearch}
								>
									<X size={14} />
								</ClearSearchButton>
							)}
						</SearchWrapper>
					</SearchRow>
				)}

				{showEmptyMessage ? (
					<EmptyMessage>
						{isEmpty ? emptyMessage : NO_MATCH_MESSAGE}
					</EmptyMessage>
				) : (
					<OptionsList>
						{hasNoSearchResults && emptyTitle ? (
							<EmptyCardState
								title={emptyTitle}
								description={emptyDescription}
							/>
						) : (
							filteredOptions.map((option) => (
								<OptionItem
									key={option.value}
									data-testid={TEST_IDS.shared.filterDropdownOption}
									data-entity-id={option.entityId ?? option.value}
									onClick={() => handleToggle(option.value)}
								>
									<OptionRow>
										<Checkbox
											checked={pendingValues.includes(option.value)}
											onCheckedChange={() => handleToggle(option.value)}
											onClick={(e) => e.stopPropagation()}
										/>
										{option.icon}
										<OptionLabel>{option.label}</OptionLabel>
									</OptionRow>
								</OptionItem>
							))
						)}
					</OptionsList>
				)}
				{!isEmpty && (
					<Footer>
						<ApplyButton
							data-testid={TEST_IDS.shared.filterDropdownApply}
							onClick={handleApply}
						>
							החל
							{pendingValues.length > 0 && ` (${pendingValues.length})`}
						</ApplyButton>
						<ResetButton
							data-testid={TEST_IDS.shared.filterDropdownReset}
							type="button"
							disabled={pendingValues.length === 0}
							onClick={handleReset}
						>
							איפוס
						</ResetButton>
					</Footer>
				)}
			</StyledPopoverContent>
		</Popover>
	)
}

export { FilterDropdown }
export type { FilterOption }

// ─── Styled ─────────────────────────────────────────────────────────────────

const StyledPopoverContent = styled(PopoverContent)`
  direction: rtl;
  width: 248px;
  padding: 0;
  gap: 0;
  border-radius: 6px;
  box-shadow: var(--boxShadowSecondary);
`

const SearchRow = styled.div`
  direction: rtl;
  display: flex;
  padding: 7px 8px;
  border-bottom: 1px solid var(--line);
`

const SearchWrapper = styled.div`
  direction: rtl;
  display: flex;
  flex: 1;
  align-items: center;
  gap: 4px;
  height: 32px;
  padding-inline: 11px 8px;
  border: 1px solid var(--card-border);
  border-radius: 6px;

  &:focus-within {
    border-color: var(--button-color-hover);
  }
`

const SearchField = styled.input`
  flex: 1;
  height: 100%;
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--text-color-2);
  text-align: right;
  direction: rtl;

  &::placeholder {
    color: var(--Text-color-text-placeholder);
  }
`

const ClearSearchButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 0;
  border: none;
  background: none;
  color: var(--sea-ink-soft);
  cursor: pointer;

  &:hover {
    color: var(--sea-ink);
  }
`

const EmptyMessage = styled.div`
  direction: rtl;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 58px;
  margin: 8px;
  padding: 5px 12px;
  border-radius: 4px;
  text-align: center;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--Components-Dropdown-Global-colorTextDescription);
`

const OptionsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  max-height: 220px;
  overflow-y: scroll;
  direction: ltr;
`

const OptionItem = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 32px;
  padding: 0 12px;
  border: none;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;

  &:hover {
    background: var(--link-bg-hover);
  }
`

const OptionRow = styled.div`
  direction: rtl;
  display: flex;
  align-items: center;
  align-self: flex-end;
  gap: 8px;
  width: 100%;
`

const OptionLabel = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
`

const Footer = styled.div`
  direction: ltr;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border-top: 1px solid var(--line);
`

const ApplyButton = styled.button`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0 7px;
  border: none;
  border-radius: 4px;
  background: linear-gradient(165deg, var(--purple-start) 0%, var(--purple-end) 100%);
  color: var(--primary-foreground);
  font-size: var(--fs-btn);
  cursor: pointer;
  transition: opacity 0.15s;

  &:hover {
    opacity: 0.9;
  }
`

const ResetButton = styled.button`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0 7px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--sea-ink-soft);
  font-size: var(--fs-btn);
  cursor: pointer;

  &:disabled {
    color: var(--Text-color-text-placeholder);
    cursor: default;
  }

  &:hover:not(:disabled) {
    background: var(--link-bg-hover);
  }
`
