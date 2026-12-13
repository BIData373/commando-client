import { Download } from "lucide-react"
import type { SourceAttachmentDto } from "../../api/model"
import { TEST_IDS } from "../../consts/test-ids"
import { DOWNLOAD_LABEL } from "../../functions/discussion-document-utils"
import { useAttachmentDownload } from "../../hooks/useAttachmentDownload"
import { useOpenDocument } from "../../hooks/useOpenDocument"
import {
	isMockDocument,
	mockDownloadDocument,
} from "../../store/discussion-documents-mock"
import { DocumentActionsMenu } from "./DocumentActionsMenu"
import { DocumentDetails } from "./DocumentDetails"
import { DocumentIconButton } from "./DocumentIconButton"
import { DocumentRowFrame } from "./DocumentRowFrame"

interface DocumentRowProps {
	document: SourceAttachmentDto
	canManage: boolean
}

export function DocumentRow({ document, canManage }: DocumentRowProps) {
	const { open } = useOpenDocument()
	const { download, isDownloading } = useAttachmentDownload()

	function handleOpen() {
		open(document)
	}

	// FIX: the download failure toast is specced (8ה) but not designed yet
	function handleDownload() {
		// TEMPORARY: see discussion-documents-mock.ts
		if (isMockDocument(document.id)) {
			mockDownloadDocument(document.id)
			return
		}

		download(document)
	}

	return (
		<DocumentRowFrame
			data-testid={TEST_IDS.discussionDocuments.row}
			data-entity-id={document.id}
			fileName={document.name}
			onOpen={handleOpen}
			details={
				<DocumentDetails
					fileName={document.name}
					createdAt={document.createdAt}
				/>
			}
			actions={
				canManage ? (
					<DocumentActionsMenu
						document={document}
						onDownload={handleDownload}
					/>
				) : (
					<DocumentIconButton
						data-testid={TEST_IDS.discussionDocuments.rowDownload}
						aria-label={DOWNLOAD_LABEL}
						disabled={isDownloading}
						onClick={handleDownload}
					>
						<Download size={16} />
					</DocumentIconButton>
				)
			}
		/>
	)
}
