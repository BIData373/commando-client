import styled from "@emotion/styled"
import { ChevronDown } from "lucide-react"
import { TEST_IDS } from "src/consts/test-ids"
import {
	ARCHIVED_GROUP_LABEL,
	formatGroupLabel,
} from "src/functions/discussion-screen-utils"

interface ArchivedTasksGroupHeaderProps {
	count: number
	isOpen: boolean
	onToggle(): void
}

export function ArchivedTasksGroupHeader({
	count,
	isOpen,
	onToggle,
}: ArchivedTasksGroupHeaderProps) {
	return (
		<Header
			type="button"
			data-testid={TEST_IDS.discussionScreen.archivedGroup}
			aria-expanded={isOpen}
			onClick={onToggle}
		>
			<ChevronWrap $isOpen={isOpen}>
				<ChevronDown size={16} />
			</ChevronWrap>
			{formatGroupLabel(ARCHIVED_GROUP_LABEL, count)}
		</Header>
	)
}

const Header = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 40px;
  padding-inline: 16px;
  border: none;
  border-block: 0.5px solid var(--Background-color-bg-text-active);
  background: var(--chip-bg);
  color: var(--text-color-2);
  font-size: var(--fs-btn);
  font-weight: 500;
  text-align: start;
  cursor: pointer;

  &:hover {
    background: var(--link-bg-hover);
  }
`

const ChevronWrap = styled.span<{ $isOpen: boolean }>`
  display: flex;
  flex-shrink: 0;
  transform: rotate(${({ $isOpen }) => ($isOpen ? "180deg" : "0deg")});
  transition: transform 0.15s ease;
`
