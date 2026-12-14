import styled from "@emotion/styled"
import { Download } from "lucide-react"
import { useGetSourceAttachment } from "../../api/source-attachment/source-attachment"
import { TEST_IDS } from "../../consts/test-ids"
import {
	DOWNLOAD_LABEL,
	NO_PREVIEW_MESSAGE,
} from "../../functions/discussion-document-utils"
import { useAttachmentDownload } from "../../hooks/useAttachmentDownload"
import { PrimaryButton } from "../shared/PrimaryButton"
import { DocumentDetails } from "./DocumentDetails"
import { DocumentTypeIcon } from "./DocumentTypeIcon"

interface NoPreviewDocumentProps {
	documentId: number
}

/** Same page for every role: manager, viewer and assignee. Download is its only action. */
export function NoPreviewDocument({ documentId }: NoPreviewDocumentProps) {
	const { data: document } = useGetSourceAttachment({ id: documentId })
	const { download, isDownloading } = useAttachmentDownload()

	function handleDownload() {
		download(document)
	}

	if (!document) {
		return null
	}

	return (
		<Page data-testid={TEST_IDS.discussionDocuments.noPreviewPage}>
			<DocumentTypeIcon fileName={document.name} size={48} />
			<Name dir="auto">{document.name}</Name>
			<CenteredDetails
				attachmentId={document.id}
				fileName={document.name}
				createdAt={document.createdAt}
			/>
			<Message>{NO_PREVIEW_MESSAGE}</Message>
			<PrimaryButton
				data-testid={TEST_IDS.discussionDocuments.noPreviewDownload}
				height={40}
				loading={isDownloading}
				onClick={handleDownload}
				title={
					<>
						{DOWNLOAD_LABEL}
						<Download size={16} />
					</>
				}
			/>
		</Page>
	)
}

const Page = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex: 1;
  min-height: 100%;
  padding: 24px;
  background: var(--background-area);
  text-align: center;
`

const Name = styled.h1`
  margin: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  font-size: var(--fs-xl);
  font-weight: 500;
  line-height: 28px;
  color: var(--sea-ink);
`

const CenteredDetails = styled(DocumentDetails)`
  justify-content: center;
  font-size: var(--fs-base);
`

const Message = styled.p`
  margin: 12px 0 4px;
  font-size: var(--fs-base);
  line-height: 24px;
  color: var(--text-color);
`
