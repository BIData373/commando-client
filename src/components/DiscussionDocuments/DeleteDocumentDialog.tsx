import styled from "@emotion/styled"
import { AlertCircle } from "lucide-react"
import { TEST_IDS } from "../../consts/test-ids"
import { DELETE_DOCUMENT_DIALOG } from "../../functions/discussion-document-utils"
import { ModalContent } from "../shared/ModalContent"
import { Dialog } from "../ui/dialog"

interface DeleteDocumentDialogProps {
	onConfirm(): void
	onClose(): void
}

export function DeleteDocumentDialog({
	onConfirm,
	onClose,
}: DeleteDocumentDialogProps) {
	function handleOpenChange(open: boolean) {
		if (!open) {
			onClose()
		}
	}

	function handleConfirm() {
		onClose()
		onConfirm()
	}

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<Card
				data-testid={TEST_IDS.discussionDocuments.deleteDialog}
				showCloseButton={false}
			>
				<Body>
					<WarningIcon size={22} />
					<TextWrapper>
						<Title>{DELETE_DOCUMENT_DIALOG.title}</Title>
						<Text>{DELETE_DOCUMENT_DIALOG.text}</Text>
						<Actions>
							<CancelButton
								data-testid={TEST_IDS.discussionDocuments.deleteCancel}
								onClick={onClose}
							>
								{DELETE_DOCUMENT_DIALOG.cancel}
							</CancelButton>
							<DangerButton
								data-testid={TEST_IDS.discussionDocuments.deleteConfirm}
								onClick={handleConfirm}
							>
								{DELETE_DOCUMENT_DIALOG.confirm}
							</DangerButton>
						</Actions>
					</TextWrapper>
				</Body>
			</Card>
		</Dialog>
	)
}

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
  justify-content: flex-end;
  gap: 8px;
  padding-block-start: 12px;
`

const ActionButton = styled.button`
  height: 32px;
  padding-inline: 15px;
  border-radius: 6px;
  font-size: var(--fs-btn);
  line-height: 22px;
  white-space: nowrap;
  cursor: pointer;
`

const DangerButton = styled(ActionButton)`
  border: none;
  background: var(--Components-Form-Component-labelRequiredMarkColor);
  color: var(--background);

  &:hover {
    opacity: 0.9;
  }
`

const CancelButton = styled(ActionButton)`
  border: 1px solid var(--line);
  background: var(--background);
  color: var(--sea-ink);

  &:hover {
    background: var(--link-bg-hover);
  }
`
