// TEMPORARY MOCK: delete once the server can extract tasks from a file without
// keeping it as a discussion document and without creating the tasks before "save".
// To see every state, pick a file whose name contains:
//   "fail"  → the extraction fails
//   "empty" → no tasks are found
//   anything else → three tasks are extracted

import { useEffect, useRef, useState } from "react"
import { DeadlineType, ExtractionStatus, TaskCreationType } from "src/api/model"
import type { NewTaskRow } from "../components/CreateTasksFromDiscussion/TasksColumns"

const MOCK_EXTRACTION_MS = 3000
const FAIL_MARKER = "fail"
const EMPTY_MARKER = "empty"

const MOCK_TITLES = [
	"להכין סיכום ביניים ולהפיץ לצוותים",
	"לבדוק כשירות רכבים מבצעיים",
	"לעדכן את תכנית העבודה לרבעון הבא",
]

interface MockExtractionState {
	status: ExtractionStatus | null
	rows: NewTaskRow[]
}

function buildMockRows(workspaceId: number): NewTaskRow[] {
	return MOCK_TITLES.map((title, index) => {
		// Negative ids never clash with the table's own row ids
		const id = -(index + 1)

		return {
			id,
			rowKey: String(id),
			workspaceId,
			title,
			deadlineType: DeadlineType.ROLLING,
			dueDate: null,
			notes: "",
			flagged: false,
			tags: [],
			creationType: TaskCreationType.AI,
			assigneeIds: [],
			assigneeDetails: {},
		}
	})
}

function getMockOutcome(file: File, workspaceId: number): MockExtractionState {
	const name = file.name.toLowerCase()

	if (name.includes(FAIL_MARKER)) {
		return { status: ExtractionStatus.AI_SERVICE_ERROR, rows: [] }
	}

	if (name.includes(EMPTY_MARKER)) {
		return { status: ExtractionStatus.FINISHED_WITHOUT_TASKS, rows: [] }
	}

	return {
		status: ExtractionStatus.FINISHED_WITH_TASKS,
		rows: buildMockRows(workspaceId),
	}
}

export function useMockTaskExtraction(workspaceId: number) {
	const [state, setState] = useState<MockExtractionState>({
		status: null,
		rows: [],
	})
	const fileRef = useRef<File | null>(null)
	const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

	function stop() {
		clearTimeout(timerRef.current)
	}

	function start(file: File) {
		stop()
		fileRef.current = file
		setState({ status: ExtractionStatus.IN_PROGRESS, rows: [] })
		timerRef.current = setTimeout(() => {
			setState(getMockOutcome(file, workspaceId))
		}, MOCK_EXTRACTION_MS)
	}

	function retry() {
		if (fileRef.current) {
			start(fileRef.current)
		}
	}

	// Stops a pending extraction when the modal closes
	useEffect(() => () => clearTimeout(timerRef.current), [])

	return {
		status: state.status,
		rows: state.rows,
		isExtracting: state.status === ExtractionStatus.IN_PROGRESS,
		start,
		retry,
		cancel: stop,
	}
}
