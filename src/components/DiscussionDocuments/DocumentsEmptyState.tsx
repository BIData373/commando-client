import styled from "@emotion/styled"
import emptyState from "../../assets/empty-states/empty-state.svg"
import { TEST_IDS } from "../../consts/test-ids"
import { DROP_FILES_HINT } from "../../functions/discussion-document-utils"

interface DocumentsEmptyStateProps {
	title: string
	canDrop: boolean
}

export function DocumentsEmptyState({
	title,
	canDrop,
}: DocumentsEmptyStateProps) {
	return (
		<Root data-testid={TEST_IDS.discussionDocuments.emptyState}>
			<Illustration src={emptyState} alt="" />
			<Title>{title}</Title>
			{canDrop && <Hint>{DROP_FILES_HINT}</Hint>}
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 20px 24px;
  border-block-start: 1px solid var(--line);
  text-align: center;
`

const Illustration = styled.img`
  width: 60px;
  height: 60px;
  object-fit: contain;
`

const Title = styled.span`
  font-size: var(--fs-btn);
  font-weight: 500;
  line-height: 22px;
  color: var(--sea-ink);
`

const Hint = styled.span`
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--sea-ink-soft);
`
