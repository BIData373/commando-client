import { TEST_IDS } from "../../consts/test-ids"
import { DELETE_DOCUMENT_DIALOG } from "../../functions/discussion-document-utils"
import { ConfirmDeleteDialog } from "../shared/ConfirmDeleteDialog"

interface DeleteDocumentDialogProps {
	onConfirm(): void
	onClose(): void
}

export function DeleteDocumentDialog({
	onConfirm,
	onClose,
}: DeleteDocumentDialogProps) {
	// Closes first: the deletion itself runs later, behind the undo toast
	function handleConfirm() {
		onClose()
		onConfirm()
	}

	return (
		<ConfirmDeleteDialog
			title={DELETE_DOCUMENT_DIALOG.title}
			text={DELETE_DOCUMENT_DIALOG.text}
			confirmLabel={DELETE_DOCUMENT_DIALOG.confirm}
			cancelLabel={DELETE_DOCUMENT_DIALOG.cancel}
			testIds={{
				dialog: TEST_IDS.discussionDocuments.deleteDialog,
				confirm: TEST_IDS.discussionDocuments.deleteConfirm,
				cancel: TEST_IDS.discussionDocuments.deleteCancel,
			}}
			onConfirm={handleConfirm}
			onClose={onClose}
		/>
	)
}
