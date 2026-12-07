import type { SourceAttachmentDto } from "../api/model"
import { downloadSourceAttachment } from "../api/source-attachment/source-attachment"
import { toast } from "../components/Toast/toast-api"
import { OPEN_DOCUMENT_FAILED } from "../functions/toast-messages"

const OBJECT_URL_REVOKE_DELAY_MS = 60_000

export function useOpenAttachment() {
	async function open(attachment: Pick<SourceAttachmentDto, "id">) {
		// Opened synchronously inside the click so the popup blocker allows it
		const newWindow = window.open("", "_blank")

		try {
			const blob = await downloadSourceAttachment({ id: attachment.id })

			if (!newWindow) {
				throw new Error("Missing window")
			}

			const objectUrl = URL.createObjectURL(blob)
			newWindow.opener = null
			newWindow.location.href = objectUrl
			setTimeout(
				() => URL.revokeObjectURL(objectUrl),
				OBJECT_URL_REVOKE_DELAY_MS,
			)
		} catch (error) {
			console.error("Failed to open attachment", error)
			newWindow?.close()
			toast.failure(OPEN_DOCUMENT_FAILED)
		}
	}

	return { open }
}
