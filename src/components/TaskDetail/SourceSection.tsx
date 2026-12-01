import styled from "@emotion/styled"
import { ArrowLeft, Paperclip } from "lucide-react"
import { TEST_IDS } from "src/consts/test-ids"
import {
	type DiscussionDocument,
	formatDocumentsCount,
	type SourceWithDocuments,
} from "src/functions/discussion-documents"
import { useOpenAttachment } from "src/hooks/useOpenAttachment"
import { formatDateMonthYear } from "src/utils/time-format"
import EllipsisTooltip from "../shared/EllipsisTooltip"

interface SourceSectionProps {
	source: SourceWithDocuments
	documents: DiscussionDocument[]
	onNavigateToDiscussion?: () => void
}

export function SourceSection({
	source: { name, date },
	documents,
	onNavigateToDiscussion,
}: SourceSectionProps) {
	const { open } = useOpenAttachment()

	return (
		<>
			<DiscussionRow>
				<SourceName data-testid={TEST_IDS.taskDetail.sourceName}>
					{name}
				</SourceName>
				{date && <SourceDate>{formatDateMonthYear(date)}</SourceDate>}
				{onNavigateToDiscussion && (
					<GoToDiscussionButton
						data-testid={TEST_IDS.taskDetail.goToDiscussion}
						onClick={onNavigateToDiscussion}
					>
						מעבר לדיון
						<ArrowLeft size={14} />
					</GoToDiscussionButton>
				)}
			</DiscussionRow>

			{documents.length > 0 && (
				<DocumentsBlock>
					<DocumentsCount data-testid={TEST_IDS.taskDetail.documentsCount}>
						{formatDocumentsCount(documents.length)}
					</DocumentsCount>
					<DocumentsGrid>
						{documents.map((document) => (
							<DocumentLink
								key={document.id}
								data-testid={TEST_IDS.taskDetail.documentLink}
								onClick={() => open(document.key, document.name)}
							>
								<Paperclip size={14} />
								<EllipsisTooltip tooltip={document.name} dir="auto">
									{document.name}
								</EllipsisTooltip>
							</DocumentLink>
						))}
					</DocumentsGrid>
				</DocumentsBlock>
			)}
		</>
	)
}

const DiscussionRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  align-self: stretch;
`

const SourceName = styled.span`
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--sea-ink);
  white-space: normal;
  overflow-wrap: break-word;
  min-width: 0;
`

const SourceDate = styled.span`
  flex-shrink: 0;
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--sea-ink-soft);
`

const GoToDiscussionButton = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-400);
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    background: var(--link-bg-hover);
  }
`

const DocumentsBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-self: stretch;
`

const DocumentsCount = styled.span`
  font-size: var(--fs-btn);
  font-weight: 400;
  color: var(--sea-ink-soft);
`

const DocumentsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 24px;
`

const DocumentLink = styled.button`
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 8px;
  max-width: 100%;
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--active-color);
  cursor: pointer;

  svg {
    flex-shrink: 0;
  }

  &:hover {
    text-decoration: underline;
  }
`
