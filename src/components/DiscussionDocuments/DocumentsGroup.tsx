import styled from "@emotion/styled"
import type { DragEvent } from "react"
import { TEST_IDS } from "../../consts/test-ids"
import {
	DOCUMENT_GROUP_COPY,
	getGroupKey,
} from "../../functions/discussion-document-utils"
import type { DocumentGroupData } from "../../hooks/useDiscussionDocuments"
import { DocumentRow } from "./DocumentRow"
import { DocumentsEmptyState } from "./DocumentsEmptyState"
import { DocumentUploadRow } from "./DocumentUploadRow"
import { LimitExceededAlert } from "./LimitExceededAlert"
import { UploadDocumentButton } from "./UploadDocumentButton"

export interface LimitAlertData {
	existingCount: number
	selectedCount: number
}

interface DocumentsGroupProps {
	group: DocumentGroupData
	canManage: boolean
	isLimitReached: boolean
	limitAlert: LimitAlertData | null
	onCloseLimitAlert(): void
	onFilesSelected(files: File[]): void
}

export function DocumentsGroup({
	group: { visibleToAssignees, documents, uploads },
	canManage,
	isLimitReached,
	limitAlert,
	onCloseLimitAlert,
	onFilesSelected,
}: DocumentsGroupProps) {
	const { title, description, emptyTitle } =
		DOCUMENT_GROUP_COPY[getGroupKey(visibleToAssignees)]
	const canDrop = canManage && !isLimitReached
	const isEmpty = documents.length === 0 && uploads.length === 0

	function isFileDrag(event: DragEvent) {
		return event.dataTransfer.types.includes("Files")
	}

	// Always prevented, so a refused drop never makes the browser open the file itself
	function handleDragOver(event: DragEvent<HTMLElement>) {
		if (!isFileDrag(event)) {
			return
		}

		event.preventDefault()
		event.dataTransfer.dropEffect = canDrop ? "copy" : "none"
	}

	function handleDrop(event: DragEvent<HTMLElement>) {
		if (!isFileDrag(event)) {
			return
		}

		event.preventDefault()

		if (canDrop) {
			onFilesSelected(Array.from(event.dataTransfer.files))
		}
	}

	return (
		<Card
			data-testid={TEST_IDS.discussionDocuments.group}
			data-entity-id={getGroupKey(visibleToAssignees)}
			onDragOver={handleDragOver}
			onDrop={handleDrop}
		>
			<Header>
				<TitleRow>
					<Title>
						{title}{" "}
						<span data-testid={TEST_IDS.discussionDocuments.groupCount}>
							({documents.length})
						</span>
					</Title>
					{canManage && (
						<UploadDocumentButton
							isLimitReached={isLimitReached}
							onFilesSelected={onFilesSelected}
						/>
					)}
				</TitleRow>
				<Description>{description}</Description>
			</Header>

			{limitAlert && (
				<LimitExceededAlert
					existingCount={limitAlert.existingCount}
					selectedCount={limitAlert.selectedCount}
					onClose={onCloseLimitAlert}
				/>
			)}

			{isEmpty ? (
				<DocumentsEmptyState title={emptyTitle} canDrop={canManage} />
			) : (
				<>
					{uploads.map((upload) => (
						<DocumentUploadRow key={upload.id} upload={upload} />
					))}
					{documents.map((document) => (
						<DocumentRow
							key={document.id}
							document={document}
							canManage={canManage}
						/>
					))}
				</>
			)}
		</Card>
	)
}

const Card = styled.section`
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: 1px solid var(--card-border);
  border-radius: 8px;
  background: var(--background);
  overflow: hidden;
`

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 20px 16px;
  background: var(--card-background);
`

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 32px;
`

const Title = styled.h2`
  margin: 0;
  font-size: var(--fs-xl);
  font-weight: 500;
  line-height: 28px;
  color: var(--sea-ink);
`

const Description = styled.p`
  margin: 0;
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--sea-ink-soft);
`
