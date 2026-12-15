import { getListSourcesQueryKey, useDeleteSource } from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import {
	DELETE_DISCUSSION_FAILED,
	deleteDiscussionMessage,
} from "src/functions/toast-messages"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries } from "src/query-client"
import { ConfirmDeleteDialog } from "../shared/ConfirmDeleteDialog"

interface DeleteDiscussionDialogProps {
	sourceId: number
	hasDocuments: boolean
	onClose(): void
	onDeleted(): void
}

export function DeleteDiscussionDialog({
	sourceId,
	hasDocuments,
	onClose,
	onDeleted,
}: DeleteDiscussionDialogProps) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()
	const { mutate: deleteSource, isPending } = useDeleteSource({
		mutation: {
			meta: {
				toast: {
					success: deleteDiscussionMessage,
					error: DELETE_DISCUSSION_FAILED,
				},
			},
			onSuccess: () => {
				invalidateQueries([getListSourcesQueryKey({ workspaceId })])
				onClose()
				onDeleted()
			},
			onError: onClose,
		},
	})

	function handleDeleteSource() {
		deleteSource({ pathParams: { id: sourceId } })
	}

	return (
		<ConfirmDeleteDialog
			title="מחיקת דיון"
			text={
				hasDocuments
					? "כל המסמכים המשויכים לדיון יימחקו. ההנחיות המשויכות יישארו במערכת, והשיוך שלהן לדיון יוסר."
					: "לאחר המחיקה, כל ההנחיות המשויכות יישארו במערכת והשיוך שלהן לדיון יוסר."
			}
			confirmLabel="מחק דיון"
			cancelLabel="ביטול"
			testIds={{
				dialog: TEST_IDS.discussion.deleteDialog,
				confirm: TEST_IDS.discussion.deleteConfirm,
				cancel: TEST_IDS.shared.confirmPopoverCancel,
			}}
			isPending={isPending}
			onConfirm={handleDeleteSource}
			onClose={onClose}
		/>
	)
}
