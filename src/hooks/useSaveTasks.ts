import {
	type CreateTaskDto,
	DeadlineType,
	type TaskWithWorkspaceDto,
} from "src/api/model"
import { viewTasks } from "src/api/user-viewed-tasks/user-viewed-tasks"
import { toast } from "src/components/Toast/toast-api"
import { saveTaskMessage, type ToastCopy } from "src/functions/toast-messages"
import { invalidateQueries } from "src/query-client"
import { getListSourcesQueryKey } from "../api/source/source"
import { getListTagsQueryKey } from "../api/tag/tag"
import {
	getListPersonalTaskRowsQueryKey,
	getListTaskRowsQueryKey,
	useCreateTask,
	useUpdateTask,
} from "../api/task/task"

interface TaskInput extends CreateTaskDto {
	groupKey?: string
	taskId?: number
}

interface TaskUpdate extends TaskInput {
	taskId: number
}

function isUpdate(input: TaskInput): input is TaskUpdate {
	return input.taskId !== undefined
}

function toTaskData({ deadlineType, title, taskId, ...input }: TaskInput) {
	return {
		title: title.trim(),
		deadlineType: deadlineType ?? DeadlineType.ROLLING,
		dueDate: input.dueDate ?? null,
		...input,
	}
}

async function onSuccess(data: TaskWithWorkspaceDto) {
	await viewTasks({ taskId: data.id })
}

export function useSaveTasks(
	workspaceId: number,
	onDone?: () => void,
	message: ToastCopy = saveTaskMessage,
) {
	const { mutateAsync: createTask, isPending: isCreating } = useCreateTask({
		mutation: { onSuccess },
	})

	const { mutateAsync: updateTask, isPending: isUpdating } = useUpdateTask({
		mutation: { onSuccess },
	})

	/** Saves every input and returns the task ids in the order of the inputs, or nothing if any failed. */
	async function saveTasks(inputs: TaskInput[]) {
		const results = await Promise.allSettled(
			inputs.map((input) =>
				isUpdate(input)
					? updateTask({
							pathParams: { id: input.taskId },
							data: toTaskData(input),
						})
					: createTask({ data: toTaskData(input) }),
			),
		)

		const taskIds = results.flatMap((result) =>
			result.status === "fulfilled" ? [result.value.id] : [],
		)
		const saved = {
			succeeded: taskIds.length,
			failed: results.length - taskIds.length,
		}

		if (saved.succeeded > 0) {
			invalidateQueries([
				getListTaskRowsQueryKey({ workspaceId }),
				getListPersonalTaskRowsQueryKey(),
				getListTagsQueryKey(),
				getListSourcesQueryKey({ workspaceId }),
			])

			onDone?.()
		}

		toast.batch(saved, { message })

		return saved.failed === 0 ? taskIds : undefined
	}

	return { saveTasks, isPending: isCreating || isUpdating }
}
