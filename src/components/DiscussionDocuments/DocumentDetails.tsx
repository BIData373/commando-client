import styled from "@emotion/styled"
import {
	formatFileSize,
	formatUploadDate,
	getDocumentTypeLabel,
} from "../../functions/discussion-document-utils"

interface DocumentDetailsProps {
	fileName: string
	createdAt: Date | string
	size?: number
	className?: string
}

/** "Type • size • upload date", one span each so mixed Hebrew/English never reorders. */
export function DocumentDetails({
	fileName,
	createdAt,
	size,
	className,
}: DocumentDetailsProps) {
	const parts = [
		getDocumentTypeLabel(fileName),
		formatFileSize(size),
		formatUploadDate(createdAt),
	]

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
