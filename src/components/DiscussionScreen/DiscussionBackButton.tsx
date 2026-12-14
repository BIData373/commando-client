import styled from "@emotion/styled"
import { ArrowRight } from "lucide-react"
import { TEST_IDS } from "src/consts/test-ids"
import { BACK_LABEL } from "src/functions/discussion-screen-utils"

interface DiscussionBackButtonProps {
	onClick(): void
}

export function DiscussionBackButton({ onClick }: DiscussionBackButtonProps) {
	return (
		<Button
			type="button"
			data-testid={TEST_IDS.discussionScreen.back}
			onClick={onClick}
		>
			<ArrowRight size={16} />
			{BACK_LABEL}
		</Button>
	)
}

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  height: 32px;
  padding-inline: 12px;
  border: none;
  border-radius: 6px;
  background: var(--chip-bg);
  color: var(--text-color-2);
  font-size: var(--fs-btn);
  line-height: 22px;
  cursor: pointer;

  &:hover {
    background: var(--link-bg-hover);
  }
`
