import styled from "@emotion/styled"
import { AlertCircle, RotateCw, X } from "lucide-react"
import { TEST_IDS } from "../../consts/test-ids"
import {
	REMOVE_UPLOAD_LABEL,
	RETRY_UPLOAD_LABEL,
	UPLOAD_FAILED_MESSAGE,
	UPLOADING_LABEL,
} from "../../functions/discussion-document-copy"
import {
	type DocumentUpload,
	UploadStatus,
	useDiscussionDocumentsStore,
} from "../../store/discussion-documents-store"
import { SpinIcon } from "../shared/SpinIcon"
import { DocumentIconButton } from "./DocumentIconButton"
import { DocumentRowFrame } from "./DocumentRowFrame"

interface DocumentUploadRowProps {
	upload: DocumentUpload
}

/** A file on its way up: progress bar (or spinner), or the failure message with retry. */
export function DocumentUploadRow({ upload }: DocumentUploadRowProps) {
	const isFailed = upload.status === UploadStatus.FAILED
	const cancelUpload = useDiscussionDocumentsStore(
		(state) => state.cancelUpload,
	)
	const retryUpload = useDiscussionDocumentsStore((state) => state.retryUpload)

	function handleCancel() {
		cancelUpload(upload.id)
	}

	function handleRetry() {
		retryUpload(upload.id)
	}

	function renderProgress() {
		if (upload.progress === null) {
			return (
				<ProgressLine>
					<SpinIcon size={14} />
					<ProgressText>{UPLOADING_LABEL}</ProgressText>
				</ProgressLine>
			)
		}

		return (
			<ProgressLine>
				<Track>
					<Fill $percent={upload.progress} />
				</Track>
				<ProgressText>
					{UPLOADING_LABEL} {upload.progress}%
				</ProgressText>
			</ProgressLine>
		)
	}

	return (
		<DocumentRowFrame
			data-testid={TEST_IDS.discussionDocuments.uploadRow}
			data-failed={isFailed || undefined}
			fileName={upload.file.name}
			details={
				isFailed ? (
					<ErrorLine>
						<AlertCircle size={14} />
						{UPLOAD_FAILED_MESSAGE}
					</ErrorLine>
				) : (
					<div data-testid={TEST_IDS.discussionDocuments.uploadProgress}>
						{renderProgress()}
					</div>
				)
			}
			actions={
				<>
					{isFailed && (
						<RetryButton
							data-testid={TEST_IDS.discussionDocuments.uploadRetry}
							onClick={handleRetry}
						>
							<RotateCw size={16} />
							{RETRY_UPLOAD_LABEL}
						</RetryButton>
					)}
					<DocumentIconButton
						data-testid={TEST_IDS.discussionDocuments.uploadCancel}
						aria-label={REMOVE_UPLOAD_LABEL}
						onClick={handleCancel}
					>
						<X size={16} />
					</DocumentIconButton>
				</>
			}
		/>
	)
}

const ProgressLine = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--active-color);
`

const Track = styled.div`
  width: 240px;
  max-width: 50%;
  height: 4px;
  border-radius: 2px;
  background: var(--status-bar-empty);
  overflow: hidden;
`

const Fill = styled.div<{ $percent: number }>`
  width: ${({ $percent }) => $percent}%;
  height: 100%;
  border-radius: 2px;
  background: var(--active-color);
  transition: width 0.2s ease-out;
`

const ProgressText = styled.span`
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--sea-ink-soft);
  white-space: nowrap;
`

const ErrorLine = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--Error-color-error);

  svg {
    flex-shrink: 0;
  }
`

const RetryButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding-inline: 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--active-color);
  cursor: pointer;

  &:hover {
    background: var(--link-bg-hover);
  }
`
