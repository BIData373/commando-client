import { useRouter } from "@tanstack/react-router"
import type { SourceAttachmentDto } from "../api/model"

/** Opens a document in a new tab, which shows the file itself or the no-preview page. */
export function useOpenDocument() {
	const router = useRouter()

	function open(document: Pick<SourceAttachmentDto, "id">) {
		const { href } = router.buildLocation({
			to: "/documents/$documentId",
			params: { documentId: String(document.id) },
		})
		window.open(href, "_blank", "noopener")
	}

	return { open }
}
