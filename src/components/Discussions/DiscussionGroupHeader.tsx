import styled from "@emotion/styled"
import { TbChevronDown } from "react-icons/tb"
import { TEST_IDS } from "src/consts/test-ids"
import type { DiscussionGroupKey } from "./group-discussions"

interface DiscussionGroupHeaderProps {
	groupKey: DiscussionGroupKey
	title: string
	count: number
	collapsed: boolean
	onToggle(key: DiscussionGroupKey): void
}

export function DiscussionGroupHeader({
	groupKey,
	title,
	count,
	collapsed,
	onToggle,
}: DiscussionGroupHeaderProps) {
	function handleClick() {
		onToggle(groupKey)
	}

	return (
		<Header
			type="button"
			data-testid={TEST_IDS.discussions.groupHeader}
			data-entity-id={groupKey}
			data-collapsed={collapsed}
			aria-expanded={!collapsed}
			onClick={handleClick}
		>
			<Chevron size={16} $collapsed={collapsed} />
			<Title>{title}</Title>
			<Count>({count})</Count>
		</Header>
	)
}

const Header = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--text-color-2);

  :focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
    border-radius: 4px;
  }
`

const Chevron = styled(TbChevronDown)<{ $collapsed: boolean }>`
  flex-shrink: 0;
  transition: transform 0.2s ease;
  transform: ${({ $collapsed }) => ($collapsed ? "none" : "rotate(180deg)")};
`

const Title = styled.span`
  font-size: var(--fs-base);
  font-weight: 500;
  line-height: 24px;
`

const Count = styled.span`
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color);
`
