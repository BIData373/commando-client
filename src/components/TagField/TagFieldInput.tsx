import styled from "@emotion/styled"
import { keyBy, mapValues } from "lodash"
import { ChevronDown, Tag, X } from "lucide-react"
import { useRef, useState } from "react"
import { useListTags } from "src/api/tag/tag"
import { TEST_IDS } from "src/consts/test-ids"
import { useCloseOnScroll } from "src/hooks/useCloseOnScroll"
import HighlightMatch from "../shared/HighlightMatch"
import { Popover, PopoverAnchor, PopoverContent } from "../ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

// ─── Types ───────────────────────────────────────────────────────────────────

export type TagFieldInputVariant = "boxed" | "flush"
export type TagFieldInputSize = "default" | "large"

interface TagFieldInputProps {
	workspaceId: number
	tags: string[]
	lockedTags: string[]
	onTagSelect: (tag: string) => void
	onTagRemove: (tag: string) => void
	variant?: TagFieldInputVariant
	size?: TagFieldInputSize
	placeholder?: string
	disabled?: boolean
	disabledTooltip?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

function TagFieldInput({
	workspaceId,
	tags,
	lockedTags,
	onTagSelect,
	onTagRemove,
	variant = "boxed",
	size = "default",
	placeholder,
	disabled = false,
	disabledTooltip,
}: TagFieldInputProps) {
	const isFlush = variant === "flush"
	const isLarge = size === "large"
	const [tagQuery, setTagQuery] = useState("")
	const [isDropdownOpen, setIsDropdownOpen] = useState(false)
	const inputRef = useRef<HTMLInputElement>(null)
	const inputBoxRef = useRef<HTMLDivElement>(null)

	const { data: availableTags = [] } = useListTags({ workspaceId })

	const tagIdsByName = mapValues(keyBy(availableTags, "name"), "id")

	const filteredTags = availableTags.filter(
		(tag) => tag.name.includes(tagQuery) && !tags.includes(tag.name),
	)

	const isNewTag =
		tagQuery.trim() !== "" &&
		!availableTags.some(({ name }) => name === tagQuery.trim())
	const showDropdown = isDropdownOpen && (filteredTags.length > 0 || isNewTag)

	function closeDropdown() {
		setIsDropdownOpen(false)
	}

	useCloseOnScroll(inputBoxRef, showDropdown, closeDropdown)

	function handleSelect(tag: string) {
		onTagSelect(tag)
		setTagQuery("")
	}

	function handleCreateNew() {
		if (tagQuery.trim() && !tags.includes(tagQuery.trim())) {
			onTagSelect(tagQuery.trim())
		}
		setTagQuery("")
	}

	function handleKeyDown(e: React.KeyboardEvent) {
		if (e.key === "Enter") {
			e.preventDefault()
			if (tagQuery.trim()) {
				const existing = filteredTags.find(
					({ name }) => name === tagQuery.trim(),
				)
				if (existing) {
					handleSelect(existing.name)
				} else {
					handleCreateNew()
				}
			}
		}
	}

	function handleInputBoxMouseDown(e: React.MouseEvent) {
		if (e.target !== inputRef.current) {
			e.preventDefault()
		}
	}

	function handleDropdownMouseDown(e: React.MouseEvent) {
		e.preventDefault()
	}

	function handleInputBoxClick() {
		if (disabled) {
			return
		}
		inputRef.current?.focus()
		setIsDropdownOpen(true)
	}

	function handleQueryChange(e: React.ChangeEvent<HTMLInputElement>) {
		setTagQuery(e.target.value)
		if (!isDropdownOpen) setIsDropdownOpen(true)
	}

	function handleFocus() {
		if (disabled) {
			return
		}
		setIsDropdownOpen(true)
	}

	function handleBlur() {
		setIsDropdownOpen(false)
	}

	return (
		<Popover open={showDropdown}>
			<TagFieldWrapper $flush={isFlush}>
				<Tooltip>
					<TooltipTrigger asChild>
						<PopoverAnchor asChild>
							<TagInputBox
								ref={inputBoxRef}
								$flush={isFlush}
								$large={isLarge && tags.length > 0}
								$disabled={disabled}
								aria-disabled={disabled}
								onMouseDown={handleInputBoxMouseDown}
								onClick={handleInputBoxClick}
							>
								{tags.length === 0 && !isFlush && !disabled && (
									<StyledTag size={16} />
								)}
								<InputScroll>
									<InputContent $large={isLarge}>
										{tags.map((tag) => (
											<TagChip
												key={tag}
												$large={isLarge}
												$disabled={disabled}
												data-testid={TEST_IDS.tagField.chip}
												data-entity-id={tagIdsByName[tag]}
											>
												<TagText $large={isLarge}>{tag}</TagText>
												{!disabled && !lockedTags.includes(tag) && (
													<TagRemoveButton
														data-testid={TEST_IDS.tagField.chipRemove}
														onMouseDown={() => onTagRemove(tag)}
													>
														<X size={12} />
													</TagRemoveButton>
												)}
											</TagChip>
										))}

										<TagInputField
											data-testid={TEST_IDS.tagField.input}
											$flush={isFlush}
											ref={inputRef}
											value={tagQuery}
											onChange={handleQueryChange}
											onFocus={handleFocus}
											onBlur={handleBlur}
											onKeyDown={handleKeyDown}
											readOnly={disabled}
											placeholder={
												tags.length === 0 && !disabled
													? (placeholder ??
														"מאמץ/מבצע/קטגוריה (לדוג': 'שאגת הארי' , הגנה במרחב)")
													: ""
											}
											dir="rtl"
										/>
									</InputContent>
								</InputScroll>

								{!disabled && <StyledChevronDown size={isLarge ? 12 : 16} />}
							</TagInputBox>
						</PopoverAnchor>
					</TooltipTrigger>
					{disabled && disabledTooltip && (
						<TooltipContent side="top" sideOffset={8}>
							{disabledTooltip}
						</TooltipContent>
					)}
				</Tooltip>
			</TagFieldWrapper>
			<TagDropdown
				data-testid={TEST_IDS.tagField.dropdown}
				sideOffset={4}
				align="start"
				onOpenAutoFocus={(e) => e.preventDefault()}
				onWheel={(e) => e.stopPropagation()}
				onMouseDown={handleDropdownMouseDown}
			>
				{filteredTags.length > 0 && (
					<SuggestionsHeader>הצעות</SuggestionsHeader>
				)}
				{filteredTags.map(({ id, name }) => (
					<TagOption
						key={name}
						data-testid={TEST_IDS.tagField.option}
						data-entity-id={id}
						onMouseDown={() => handleSelect(name)}
					>
						<TagOptionText>
							{tagQuery ? (
								<HighlightMatch text={name} query={tagQuery} />
							) : (
								name
							)}
						</TagOptionText>
					</TagOption>
				))}
				{isNewTag && (
					<>
						{filteredTags.length > 0 && <Divider />}
						<TagOption
							data-testid={TEST_IDS.tagField.createNew}
							onMouseDown={handleCreateNew}
						>
							<HighlightedText>{tagQuery}</HighlightedText>
							<span> (חדש)</span>
						</TagOption>
					</>
				)}
			</TagDropdown>
		</Popover>
	)
}

export default TagFieldInput

// ─── Styled ─────────────────────────────────────────────────────────────────

const TagFieldWrapper = styled.div<{ $flush: boolean }>`
position: relative;
width: 100%;
height: ${({ $flush }) => ($flush ? "100%" : "auto")};
`

const TagInputBox = styled.div<{
	$flush: boolean
	$large?: boolean
	$disabled?: boolean
}>`
  direction: rtl;
  display: flex;
  align-items: center;
  width: 100%;
  height: ${({ $flush }) => ($flush ? "100%" : "40px")};
  padding-inline: ${({ $flush, $large }) =>
		$flush ? "0" : $large ? "4px 11px" : "11px"};
  background: ${({ $flush }) => ($flush ? "transparent" : "var(--background)")};
  border: ${({ $flush }) => ($flush ? "none" : "1px solid var(--card-border)")};
  border-radius: ${({ $flush }) => ($flush ? "0" : "8px")};
  gap: 4px;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "text")};

  & input {
    cursor: inherit;
  }

  &:focus-within {
    border-color: ${({ $flush, $disabled }) => ($flush ? "transparent" : $disabled ? "var(--card-border)" : "var(--active-color)")};
    box-shadow: ${({ $flush, $disabled }) => ($flush || $disabled ? "none" : "var(--shadow-textarea-focus)")};
  }
`

const InputScroll = styled.div`
  flex: 1;
  max-height: 40px;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
  transform: scaleX(-1);
`

const InputContent = styled.div<{ $large: boolean }>`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${({ $large }) => ($large ? "4px" : "8px")};
  padding-block: ${({ $large }) => ($large ? "4px" : "2px")};
  direction: rtl;
  transform: scaleX(-1);
`

const TagInputField = styled.input<{ $flush: boolean }>`
  direction: rtl;
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: ${({ $flush }) => ($flush ? "var(--fs-btn)" : "var(--fs-base)")};
  font-weight: 400;
  line-height: 18px;
  color: var(--text-color-2);
  min-width: 60px;
  text-align: start;

  &::placeholder {
    color: var(--Text-color-text-placeholder);
  }
`

const TagChip = styled.span<{ $large: boolean; $disabled: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 8px;
  background: ${({ $large }) => ($large ? "var(--button-hover)" : "var(--card-background)")};
  border: ${({ $disabled }) => ($disabled ? "1px solid var(--card-border)" : "none")};
  border-radius: ${({ $large }) => ($large ? "6px" : "4px")};
  height: ${({ $large }) => ($large ? "32px" : "auto")};
  box-sizing: border-box;
  flex-shrink: 0;
`

const TagText = styled.span<{ $large: boolean }>`
  font-size: ${({ $large }) => ($large ? "var(--fs-base)" : "var(--fs-sm)")};
  font-weight: 400;
  line-height: ${({ $large }) => ($large ? "24px" : "20px")};
  color: var(--text-color-2);
  white-space: nowrap;
`

const TagRemoveButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--text-color-400);
  padding: 0;

  &:hover {
    color: var(--text-color-2);
  }
`

const TagDropdown = styled(PopoverContent)`
  width: var(--radix-popover-trigger-width);
  z-index: var(--z-dropdown);
  max-height: 150px;
  overflow-y: auto;
  padding: 4px;
  border-radius: 8px;
  direction: rtl;
  animation: none !important;
  gap: 0;
`

const SuggestionsHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  height: 32px;
  padding-inline: 12px;
  padding-block: 5px;
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--text-color-400);
  white-space: nowrap;
`

const TagOption = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 32px;
  padding-inline: 12px;
  padding-block: 5px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 4px;
  direction: rtl;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
  flex-shrink: 0;

  &:hover {
    background: var(--link-bg-hover);
  }
`

const TagOptionText = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const HighlightedText = styled.span`
  font-weight: 700;
`

const StyledChevronDown = styled(ChevronDown)`
  color: var(--Text-color-text-placeholder);
`
const StyledTag = styled(Tag)`
  color: var(--Text-color-text-placeholder);
`
const Divider = styled.div`
  height: 1px;
  background: var(--line);
  margin-block: 4px;
`
