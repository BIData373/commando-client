import { getAttachmentSignedUrl } from "../api/s3/s3"
import { toast } from "../components/Toast/toast-api"
import { OPEN_DOCUMENT_FAILED } from "../functions/toast-messages"

export function useOpenAttachment() {
	async function open(key: string, filename: string) {
		// Opened synchronously inside the click so the popup blocker allows it
		const newWindow = window.open("", "_blank")

		try {
			const { url } = await getAttachmentSignedUrl({
				key,
				filename,
				inline: true,
			})

			if (!url || !newWindow) {
				throw new Error("Missing signed url or window")
			}

			newWindow.opener = null
			newWindow.location.href = url
		} catch (error) {
			console.error("Failed to open attachment", error)
			newWindow?.close()
			toast.failure(OPEN_DOCUMENT_FAILED)
		}
	}

	return { open }
}
