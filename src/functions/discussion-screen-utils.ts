import { without } from "lodash"
import type { TaskRowDto, TaskRowWithWorkspaceDto } from "src/api/model"
import {
	DEFAULT_COLUMN_ORDER,
	TASK_COLUMN_ID,
} from "src/utils/task-table-utils"

export const DiscussionTab = {
	TASKS: "TASKS",
	DOCUMENTS: "DOCUMENTS",
} as const

export type DiscussionTab = (typeof DiscussionTab)[keyof typeof DiscussionTab]

/** The discussion has no workspace column, so its column ids are all task row keys */
export type DiscussionColumnId = keyof TaskRowDto

export const BACK_LABEL = "חזרה"
export const EDIT_DISCUSSION_DETAILS_LABEL = "עריכת פרטי דיון"
export const ARCHIVED_GROUP_LABEL = "בארכיון"
export const NO_DISCUSSION_TASKS = "אין הנחיות מהדיון"
export const CREATE_TASKS_LABEL = "יצירת הנחיות"
export const EXTRACT_TASKS_LABEL = "חילוץ הנחיות ממסמך"
export const OR_LABEL = "או"
export const CANCEL_LABEL = "ביטול"
export const SAVE_LABEL = "שמור"

export const LEAVE_WITHOUT_SAVING = {
	title: "לצאת בלי לשמור?",
	text: "ההנחיות שהוזנו לא יישמרו.",
	confirm: "יציאה בלי שמירה",
	cancel: "המשך עריכה",
}

export const TASKS_CREATED_MESSAGE = {
	one: "הנחיה אחת נוצרה",
	many: (amount: number) => `${amount} הנחיות נוצרו`,
}

/** The extraction alert copy for the discussion screen, worded per its spec rather than PROD. */
export const EXTRACTION_ALERT_COPY = {
	warningTitle: "לא זוהו הנחיות בקובץ",
	warningText: "אפשר לבחור קובץ מפורט יותר, או להוסיף את ההנחיות ידנית.",
	errorText: "תקלה טכנית. אפשר למלא ידנית או לנסות שוב.",
	retryLabel: "נסה שוב",
}

export const DISCUSSION_TAB_LABEL: Record<DiscussionTab, string> = {
	[DiscussionTab.TASKS]: "הנחיות מהדיון",
	[DiscussionTab.DOCUMENTS]: "מסמכים מהדיון",
}

/** Every discussion task shares the same source, so the column is left out. */
export const DISCUSSION_COLUMN_ORDER: (keyof TaskRowWithWorkspaceDto)[] =
	without(DEFAULT_COLUMN_ORDER, TASK_COLUMN_ID.source)

export const NO_HIDDEN_COLUMNS = new Set<keyof TaskRowWithWorkspaceDto>()

export function formatTabLabel(tab: DiscussionTab, count: number) {
	return `${DISCUSSION_TAB_LABEL[tab]} (${count})`
}

export function formatGroupLabel(label: string, count: number) {
	return `${label} (${count})`
}

export function formatTasksTotal(count: number) {
	return `${count} הנחיות`
}
