import styled from "@emotion/styled"
import type { SourceAttachmentDto } from "../../api/model"
import { formatUploadDate } from "../../functions/discussion-document-copy"
import { getDocumentTypeLabel } from "../../functions/file-utils"

interface DocumentDetailsProps {
	document: Pick<SourceAttachmentDto, "name" | "createdAt">
	className?: string
}

/** "Type • upload date", one span each so mixed Hebrew/English never reorders. */
export function DocumentDetails({
	document: { name, createdAt },
	className,
}: DocumentDetailsProps) {
	// FIX Show the size (formatFileSize) once the server stores it on upload and returns it in SourceAttachmentDto
	const parts = [getDocumentTypeLabel(name), formatUploadDate(createdAt)]

	return (
		<Details className={className}>
			{parts.map((part, index) => (
				<Part key={part}>
					{index > 0 && <Separator>•</Separator>}
					<bdi>{part}</bdi>
				</Part>
			))}
		</Details>
	)
}

const Details = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--sea-ink-soft);
`

const Part = styled.span`
  display: inline-flex;
  align-items: center;
`

const Separator = styled.span`
  padding-inline: 6px;
`
