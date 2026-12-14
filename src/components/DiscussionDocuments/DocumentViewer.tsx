import styled from "@emotion/styled"
import { useEffect, useState } from "react"
import type { SourceAttachmentDto } from "../../api/model"
import { useDownloadSourceAttachment } from "../../api/source-attachment/source-attachment"
import { getPreviewMimeType } from "../../functions/discussion-document-utils"
import { LoadingSpinner } from "../shared/LoadingSpinner"
import { NoPreviewDocument } from "./NoPreviewDocument"

interface DocumentViewerProps {
	document: SourceAttachmentDto
}

/**
 * Shows a file the browser can render, loaded by this tab itself: a blank tab sent to a PDF blob
 * from its opener stays blank in Chrome until refreshed, and a refresh here simply loads it again.
 */
export function DocumentViewer({ document }: DocumentViewerProps) {
	const { data: file, isError } = useDownloadSourceAttachment(
		{ id: document.id },
		{ query: { staleTime: Number.POSITIVE_INFINITY } },
	)
	const [fileUrl, setFileUrl] = useState<string>()

	useEffect(() => {
		if (!file) {
			return
		}

		// Typed by the extension, never by what the uploader sent
		const typedFile = new Blob([file], {
			type: getPreviewMimeType(document.name),
		})
		const url = URL.createObjectURL(typedFile)
		setFileUrl(url)

		return () => URL.revokeObjectURL(url)
	}, [file, document.name])

	if (isError) {
		return <NoPreviewDocument documentId={document.id} />
	}

	if (!fileUrl) {
		return <LoadingSpinner />
	}

	return <Frame src={fileUrl} title={document.name} />
}

const Frame = styled.iframe`
  display: block;
  width: 100%;
  height: 100vh;
  border: none;
`
