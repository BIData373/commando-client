import styled from "@emotion/styled"
import { AlertCircle } from "lucide-react"
import { getListSourcesQueryKey, useDeleteSource } from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import {
	DELETE_DISCUSSION_FAILED,
	deleteDiscussionMessage,
} from "src/functions/toast-messages"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries } from "src/query-client"
import { ModalContent } from "../shared/ModalContent"
import { Dialog } from "../ui/dialog"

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

	function handleOpenChange(open: boolean) {
		if (!open && !isPending) onClose()
	}

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<Card
				data-testid={TEST_IDS.discussion.deleteDialog}
				showCloseButton={false}
			>
				<Body>
					<WarningIcon size={22} />
					<TextWrapper>
						<Title>מחיקת דיון</Title>
						<Text>
							{hasDocuments
								? "כל המסמכים המשויכים לדיון יימחקו. ההנחיות המשויכות יישארו במערכת, והשיוך שלהן לדיון יוסר."
								: "לאחר המחיקה, כל ההנחיות המשויכות יישארו במערכת והשיוך שלהן לדיון יוסר."}
						</Text>
						<Actions>
							<CancelButton
								data-testid={TEST_IDS.shared.confirmPopoverCancel}
								onClick={onClose}
								disabled={isPending}
							>
								ביטול
							</CancelButton>
							<DangerButton
								data-testid={TEST_IDS.discussion.deleteConfirm}
								onClick={handleDeleteSource}
								disabled={isPending}
							>
								מחק דיון
							</DangerButton>
						</Actions>
					</TextWrapper>
				</Body>
			</Card>
		</Dialog>
	)
}

// ─── Styled ─────────────────────────────────────────────────────────────────

const Card = styled(ModalContent)`
  width: 100%;
  max-width: 416px;
  border-radius: 8px;
  box-shadow: var(--card-shadow);
`

const Body = styled.div`
  direction: rtl;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 20px 24px;
`

const WarningIcon = styled(AlertCircle)`
  flex-shrink: 0;
  color: var(--Warning-color-warning);
`

const TextWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
`

const Title = styled.h2`
  margin: 0;
  font-size: var(--fs-base);
  font-weight: 500;
  line-height: 24px;
  color: var(--sea-ink);
`

const Text = styled.p`
  margin: 0;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--sea-ink);
`

const Actions = styled.div`
  display: flex;
  gap: 8px;
  padding-block-start: 12px;
  justify-content: flex-end;
`

const buttonBase = `
  height: 32px;
  padding-inline: 15px;
  border-radius: 6px;
  font-size: var(--fs-btn);
  line-height: 22px;
  cursor: pointer;
  white-space: nowrap;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

const DangerButton = styled.button`
  ${buttonBase}
  border: none;
  background: var(--Components-Form-Component-labelRequiredMarkColor);
  color: var(--background);

  &:hover:not(:disabled) {
    opacity: 0.9;
  }
`

const CancelButton = styled.button`
  ${buttonBase}
  border: 1px solid var(--line);
  background: var(--background);
  color: var(--sea-ink);

  &:hover:not(:disabled) {
    background: var(--link-bg-hover);
  }
`
