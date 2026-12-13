import { useRouter } from "@tanstack/react-router"
import type { SourceAttachmentDto } from "../api/model"
import { isBrowserPreviewable } from "../functions/discussion-document-utils"
import {
	isMockDocument,
	mockOpenDocument,
} from "../store/discussion-documents-mock"
import { useOpenAttachment } from "./useOpenAttachment"

/** Opens a document in a new tab: the file itself, or the no-preview page when the browser can't show it. */
export function useOpenDocument() {
	const router = useRouter()
	const { open: openAttachment } = useOpenAttachment()

	function open(document: Pick<SourceAttachmentDto, "id" | "name">) {
		// TEMPORARY: see discussion-documents-mock.ts
		if (isMockDocument(document.id)) {
			mockOpenDocument(document.id)
			return
		}

		if (isBrowserPreviewable(document.name)) {
			openAttachment(document)
			return
		}

		const { href } = router.buildLocation({
			to: "/documents/$documentId",
			params: { documentId: String(document.id) },
		})
		window.open(href, "_blank", "noopener")
	}

	return { open }
}
