import styled from "@emotion/styled"
import type {
	HTMLAttributes,
	KeyboardEvent,
	ReactNode,
	SyntheticEvent,
} from "react"
import { TEST_IDS } from "../../consts/test-ids"
import { DocumentTypeIcon } from "./DocumentTypeIcon"

interface DocumentRowFrameProps
	extends Omit<HTMLAttributes<HTMLDivElement>, "onClick"> {
	fileName: string
	details: ReactNode
	actions: ReactNode
	onOpen?(): void
}

/** Icon, name and a details line on the right; actions on the left. */
export function DocumentRowFrame({
	fileName,
	details,
	actions,
	onOpen,
	...rest
}: DocumentRowFrameProps) {
	function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		if (onOpen && (event.key === "Enter" || event.key === " ")) {
			event.preventDefault()
			onOpen()
		}
	}

	// Menus and dialogs are portaled, but React still bubbles their events through here
	function stopRowEvents(event: SyntheticEvent) {
		event.stopPropagation()
	}

	return (
		<Row
			{...rest}
			$isClickable={!!onOpen}
			role={onOpen ? "button" : undefined}
			tabIndex={onOpen ? 0 : undefined}
			onClick={onOpen}
			onKeyDown={handleKeyDown}
		>
			<DocumentTypeIcon fileName={fileName} />
			<Content>
				<NameLine>
					<Name data-testid={TEST_IDS.discussionDocuments.rowName} dir="auto">
						{fileName}
					</Name>
				</NameLine>
				{details}
			</Content>
			<Actions onClick={stopRowEvents} onKeyDown={stopRowEvents}>
				{actions}
			</Actions>
		</Row>
	)
}

const Row = styled.div<{ $isClickable: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 20px;
  border-block-start: 1px solid var(--line);
  background: var(--background);
  cursor: ${({ $isClickable }) => ($isClickable ? "pointer" : "default")};
  transition: background 0.15s;

  &:hover {
    background: ${({ $isClickable }) =>
			$isClickable ? "var(--card-background)" : "var(--background)"};
  }

  &:focus-visible {
    outline: 2px solid var(--active-color);
    outline-offset: -2px;
  }
`

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-width: 0;
`

const NameLine = styled.div`
  min-width: 0;
  text-align: start;
`

const Name = styled.span`
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: top;
  font-size: var(--fs-base);
  font-weight: 500;
  line-height: 24px;
  color: var(--sea-ink);
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`
