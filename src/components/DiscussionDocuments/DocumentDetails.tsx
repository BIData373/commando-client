import styled from "@emotion/styled"
import {
	formatFileSize,
	formatUploadDate,
} from "../../functions/discussion-document-format"
import { getDocumentTypeLabel } from "../../functions/document-kind-utils"
import { useAttachmentSize } from "../../hooks/useAttachmentSize"

interface DocumentDetailsProps {
	attachmentId: number
	fileName: string
	createdAt: Date | string
	className?: string
}

/** "Type • size • upload date", one span each so mixed Hebrew/English never reorders. */
export function DocumentDetails({
	attachmentId,
	fileName,
	createdAt,
	className,
}: DocumentDetailsProps) {
	const size = useAttachmentSize(attachmentId)

	// The size joins once read, so no placeholder flashes while it loads
	const parts = [
		getDocumentTypeLabel(fileName),
		...(size === undefined ? [] : [formatFileSize(size)]),
		formatUploadDate(createdAt),
	]

	return (
		<Details className={className}>
			{parts.map((part, index) => (
				<Part key={`${index}-${part}`}>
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
