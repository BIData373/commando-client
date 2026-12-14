import styled from "@emotion/styled"
import { AlertCircle, X } from "lucide-react"
import { TEST_IDS } from "../../consts/test-ids"
import {
	CLOSE_LABEL,
	LIMIT_EXCEEDED_TITLE,
} from "../../functions/discussion-document-copy"
import { formatLimitExceededMessage } from "../../functions/discussion-document-format"

interface LimitExceededAlertProps {
	existingCount: number
	selectedCount: number
	onClose(): void
}

export function LimitExceededAlert({
	existingCount,
	selectedCount,
	onClose,
}: LimitExceededAlertProps) {
	return (
		<Alert role="alert" data-testid={TEST_IDS.discussionDocuments.limitAlert}>
			<WarningIcon size={20} />
			<Texts>
				<Title>{LIMIT_EXCEEDED_TITLE}</Title>
				<Message>
					{formatLimitExceededMessage(existingCount, selectedCount)}
				</Message>
			</Texts>
			<CloseButton
				data-testid={TEST_IDS.discussionDocuments.limitAlertClose}
				aria-label={CLOSE_LABEL}
				onClick={onClose}
			>
				<X size={16} />
			</CloseButton>
		</Alert>
	)
}

const Alert = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 20px;
  border-block-start: 1px solid var(--alert-warning-border);
  background: var(--alert-warning-bg);
`

const WarningIcon = styled(AlertCircle)`
  flex-shrink: 0;
  color: var(--alert-warning-global-warning);
`

const Texts = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-width: 0;
`

const Title = styled.span`
  font-size: var(--fs-base);
  font-weight: 500;
  line-height: 24px;
  color: var(--sea-ink);
`

const Message = styled.span`
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--sea-ink);
`

const CloseButton = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  padding: 2px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-color-400);
  cursor: pointer;

  &:hover {
    color: var(--text-color-2);
  }
`
