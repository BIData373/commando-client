import styled from "@emotion/styled"
import type { CellContext } from "@tanstack/react-table"
import type { TaskRowDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import { formatDateShort } from "../../../functions/date-utils"
import { DateText } from "../../shared/DateText"

export function DateCell<TTask extends TaskRowDto>({
	getValue,
}: CellContext<AppTableFeatures, TTask, Date | null>) {
	const date = getValue()

	return (
		<CellRoot>
			<DateText>{date && formatDateShort(date)}</DateText>
		</CellRoot>
	)
}

// A block root lets a merged cell's minimum row height center the date like the other merged cells
const CellRoot = styled.div`
  display: flex;
  align-items: center;
`
