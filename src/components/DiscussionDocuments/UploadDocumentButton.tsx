import styled from "@emotion/styled"
import { Upload } from "lucide-react"
import { type ChangeEvent, useRef } from "react"
import { TEST_IDS } from "../../consts/test-ids"
import {
	LIMIT_REACHED_TOOLTIP,
	UPLOAD_DOCUMENT_LABEL,
} from "../../functions/discussion-document-utils"
import { DisabledReasonTooltip } from "../shared/DisabledReasonTooltip"

interface UploadDocumentButtonProps {
	isLimitReached: boolean
	onFilesSelected(files: File[]): void
}

export function UploadDocumentButton({
	isLimitReached,
	onFilesSelected,
}: UploadDocumentButtonProps) {
	const inputRef = useRef<HTMLInputElement>(null)

	function handleClick() {
		inputRef.current?.click()
	}

	function handleChange(event: ChangeEvent<HTMLInputElement>) {
		onFilesSelected(Array.from(event.target.files ?? []))
		// Lets the same file be picked again right after
		event.target.value = ""
	}

	return (
		<>
			<DisabledReasonTooltip
				reason={isLimitReached ? LIMIT_REACHED_TOOLTIP : undefined}
			>
				<Button
					type="button"
					data-testid={TEST_IDS.discussionDocuments.uploadButton}
					disabled={isLimitReached}
					onClick={handleClick}
				>
					<Upload size={16} />
					{UPLOAD_DOCUMENT_LABEL}
				</Button>
			</DisabledReasonTooltip>
			<HiddenInput
				ref={inputRef}
				data-testid={TEST_IDS.discussionDocuments.fileInput}
				type="file"
				multiple
				onChange={handleChange}
			/>
		</>
	)
}

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding-inline: 15px;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  background: var(--background);
  box-shadow: var(--shadow-button);
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
  white-space: nowrap;
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s;

  &:hover:not(:disabled) {
    border-color: var(--primary);
    color: var(--primary);
  }

  &:disabled {
    background: var(--card-background);
    color: var(--text-color-400);
    box-shadow: none;
    cursor: not-allowed;
  }
`

const HiddenInput = styled.input`
  display: none;
`
