import styled from "@emotion/styled"

/** Square ghost button for the row actions: ⋮, download, cancel and remove. */
export const DocumentIconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-color-2);
  cursor: pointer;

  &:hover:not(:disabled),
  &[data-state='open'] {
    background: var(--link-bg-hover);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`
