import styled from "@emotion/styled"

export const TasksTableFooter = styled.div`
  direction: ltr;
  display: flex;
  margin-top: 16px;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
`

export const TasksTableBackButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 133px;
  height: 40px;
  border: 1px solid var(--Background-color-bg-text-active);
  border-radius: 8px;
  background: white;
  color: var(--text-color-2);
  font-size: var(--fs-base);
  font-weight: 400;
  line-height: 24px;
  cursor: pointer;
  white-space: nowrap;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: var(--shadow-inset);
    pointer-events: none;
  }

  &:hover {
    border-color: var(--button-color-hover);
    color: var(--button-color-hover);
  }
`
