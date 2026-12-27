import type { CellContext } from "@tanstack/react-table"
import { uniqBy } from "lodash"
import type { TaskRowDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import { useTaskTable } from "src/providers/TaskTableProvider"
import { getTaskTags } from "../../../utils/task-table-utils"
import { TopicCell } from "../TopicCell"

export function TagsCell<TTask extends TaskRowDto>({
	row: { original },
}: CellContext<AppTableFeatures, TTask, string[]>) {
	const { searchQuery } = useTaskTable()

	return (
		<TopicCell
			tags={uniqBy(getTaskTags(original), "name")}
			searchQuery={searchQuery}
		/>
	)
}
