import { css } from "@emotion/react"

export const TABLE_ROW_HEIGHT = 43

/** Marks a cell root whose text fills the cell's height (see `textFillRoot`). */
export const TEXT_FILL_ATTR = "data-text-fill"

export interface TextFillLayout {
	lineClamp: number
	paddingBlock: number
}

/**
 * Lets a cell's text flow into all of `cellHeight`: keeps the single-row line count
 * and centering, and adds every line that fits below the first row.
 */
export function getTextFillLayout(
	cellHeight: number,
	lineHeight: number,
	singleRowLines: number,
): TextFillLayout {
	return {
		lineClamp:
			singleRowLines + Math.floor((cellHeight - TABLE_ROW_HEIGHT) / lineHeight),
		paddingBlock: (TABLE_ROW_HEIGHT - singleRowLines * lineHeight) / 2,
	}
}

export function textFillClamp(layout: TextFillLayout | null) {
	return (
		layout &&
		css`
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: ${layout.lineClamp};
      white-space: normal;
      overflow-wrap: break-word;
    `
	)
}

/**
 * Keeps a cell root one row tall and lets its text overflow down into the rest of
 * the cell, which clips it. The text never makes the row taller, and a merged cell's
 * root stays sticky like the other merged cells.
 */
export function textFillRoot(layout: TextFillLayout | null) {
	return (
		layout &&
		css`
      height: ${TABLE_ROW_HEIGHT}px;
      overflow: visible;
      padding-block: ${layout.paddingBlock}px;
    `
	)
}

/**
 * A merged (`rowspan`) cell: top-aligned with its first row, and its content sticky
 * so it stays in view while the rows it covers scroll past. Shared by every task table.
 */
export const mergedCellStyles = css`
  vertical-align: top;
  /* \`hidden\` is the fallback for browsers without \`clip\`, which doesn't make the cell a scroll container, so sticky content follows the scroll */
  overflow: hidden;
  overflow: clip;

  & > * {
    position: sticky;
    top: var(--table-header-height, 0px);
  }

  /* Text cells that fill the merged cell keep their own one-row height (\`textFillRoot\`) */
  & > *:not([${TEXT_FILL_ATTR}]) {
    height: auto;
    min-height: var(--table-row-height);
  }
`

export function textFillPaddingBlock(layout: TextFillLayout | null) {
	return (
		layout &&
		css`
      padding-block: ${layout.paddingBlock}px;
    `
	)
}
