import styled from "@emotion/styled"
import { AlertCircle } from "lucide-react"
import type { ReactNode } from "react"
import { Dialog } from "../ui/dialog"
import { ModalContent } from "./ModalContent"

interface ConfirmDeleteDialogTestIds {
	dialog: string
	confirm: string
	cancel: string
}

interface ConfirmDeleteDialogProps {
	title: string
	text: ReactNode
	confirmLabel: string
	cancelLabel: string
	testIds: ConfirmDeleteDialogTestIds
	/** While true, the buttons are disabled and the dialog can't be closed. */
	isPending?: boolean
	onConfirm(): void
	onClose(): void
}

/** A warning dialog that asks before deleting: cancel, or the red delete button. */
export function ConfirmDeleteDialog({
	title,
	text,
	confirmLabel,
	cancelLabel,
	testIds,
	isPending = false,
	onConfirm,
	onClose,
}: ConfirmDeleteDialogProps) {
	function handleOpenChange(open: boolean) {
		if (!(open || isPending)) {
			onClose()
		}
	}

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<Card data-testid={testIds.dialog} showCloseButton={false}>
				<Body>
					<WarningIcon size={22} />
					<TextWrapper>
						<Title>{title}</Title>
						<Text>{text}</Text>
						<Actions>
							<CancelButton
								data-testid={testIds.cancel}
								onClick={onClose}
								disabled={isPending}
							>
								{cancelLabel}
							</CancelButton>
							<DangerButton
								data-testid={testIds.confirm}
								onClick={onConfirm}
								disabled={isPending}
							>
								{confirmLabel}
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
  gap: 8px;
  padding-block-start: 12px;
  justify-content: flex-end;
`

const ActionButton = styled.button`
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

const DangerButton = styled(ActionButton)`
  border: none;
  background: var(--Components-Form-Component-labelRequiredMarkColor);
  color: var(--background);

  &:hover:not(:disabled) {
    opacity: 0.9;
  }
`

const CancelButton = styled(ActionButton)`
  border: 1px solid var(--line);
  background: var(--background);
  color: var(--sea-ink);

  &:hover:not(:disabled) {
    background: var(--link-bg-hover);
  }
`
