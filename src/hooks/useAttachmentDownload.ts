import { useState } from "react"
import type { SourceAttachmentDto } from "../api/model"
import { downloadSourceAttachment } from "../api/source-attachment/source-attachment"
import { downloadBlob } from "../functions/download-utils"

export function useAttachmentDownload() {
	const [isDownloading, setIsDownloading] = useState(false)

	async function download(
		attachment?: Pick<SourceAttachmentDto, "id" | "name"> | null,
	) {
		if (!attachment || isDownloading) {
			return
		}

		setIsDownloading(true)

		try {
			const blob = await downloadSourceAttachment({ id: attachment.id })
			downloadBlob(blob, attachment.name)
		} catch (error) {
			console.error("Failed to download attachment", error)
		} finally {
			setIsDownloading(false)
		}
	}

	return { isDownloading, download }
}
