import styled from "@emotion/styled"
import {
	File,
	FileArchive,
	FileCode,
	FileImage,
	FileMusic,
	FileSpreadsheet,
	FileText,
	FileType,
	FileVideo,
	type LucideIcon,
	Mail,
	Presentation,
} from "lucide-react"
import {
	type DocumentKind,
	getDocumentKind,
} from "../../functions/discussion-document-utils"

interface DocumentKindStyle {
	icon: LucideIcon
	color: string
}

// Icon and color per file type, from the Figma legend "מקרא אייקונים לסוגי קבצים"
const KIND_STYLES: Record<DocumentKind, DocumentKindStyle> = {
	PDF: { icon: FileType, color: "var(--Colors-Base-Red-6)" },
	WORD: { icon: FileText, color: "var(--Colors-Base-Blue-6)" },
	SPREADSHEET: { icon: FileSpreadsheet, color: "var(--Colors-Base-Green-6)" },
	PRESENTATION: { icon: Presentation, color: "var(--Colors-Base-Volcano-6)" },
	TEXT: { icon: FileText, color: "var(--Colors-Base-Neutral-8)" },
	IMAGE: { icon: FileImage, color: "var(--Colors-Base-Purple-6)" },
	VIDEO: { icon: FileVideo, color: "var(--Colors-Base-Purple-6)" },
	AUDIO: { icon: FileMusic, color: "var(--Colors-Base-Cyan-6)" },
	ARCHIVE: { icon: FileArchive, color: "var(--Warning-color-warning)" },
	EMAIL: { icon: Mail, color: "var(--Colors-Base-Blue-6)" },
	CODE: { icon: FileCode, color: "var(--Colors-Base-Cyan-6)" },
	OTHER: { icon: File, color: "var(--Colors-Base-Neutral-8)" },
}

interface DocumentTypeIconProps {
	fileName: string
	size?: number
}

export function DocumentTypeIcon({
	fileName,
	size = 20,
}: DocumentTypeIconProps) {
	const { icon: Icon, color } = KIND_STYLES[getDocumentKind(fileName)]

	return (
		<IconColor $color={color}>
			<Icon size={size} />
		</IconColor>
	)
}

const IconColor = styled.span<{ $color: string }>`
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ $color }) => $color};
`
