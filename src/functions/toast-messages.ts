import { HttpStatusCode } from "axios"
import { FILE_UPLOAD_LIMIT_MB } from "src/utils/env-utils"
import { formatFileSize } from "./file-utils"
/** A bare string when the copy never varies, or singular plus a plural form. */
export type ToastCopy =
	| string
	| { one: string; many: (amount: number) => string }

export function count(copy: ToastCopy, amount: number): string {
	if (typeof copy === "string") {
		return copy
	}

	if (amount === 1) {
		return copy.one
	}

	return copy.many(amount)
}

export const createTaskMessage: ToastCopy = {
	one: "ההנחיה נוצרה בהצלחה",
	many: (amount) => `${amount} הנחיות נוצרו בהצלחה`,
}

export const updateTaskMessage: ToastCopy = {
	one: "ההנחיה עודכנה בהצלחה",
	many: (amount) => `${amount} הנחיות עודכנו בהצלחה`,
}

/** Mixed create-and-update saves report one outcome, not one per verb. */
export const saveTaskMessage: ToastCopy = {
	one: "ההנחיה נשמרה בהצלחה",
	many: (amount) => `${amount} הנחיות נשמרו בהצלחה`,
}

export const deleteTaskMessage: ToastCopy = {
	one: "ההנחיה נמחקה בהצלחה",
	many: (amount) => `${amount} הנחיות נמחקו בהצלחה`,
}

export const updateStatusMessage: ToastCopy = {
	one: "סטטוס ההנחיה עודכן בהצלחה",
	many: (amount) => `סטטוס ${amount} הנחיות עודכן בהצלחה`,
}

export const archiveTaskMessage: ToastCopy = {
	one: "ההנחיה הועברה לארכיון בהצלחה",
	many: (amount) => `${amount} הנחיות הועברו לארכיון בהצלחה`,
}

export const unarchiveTaskMessage: ToastCopy = {
	one: "ההנחיה הוחזרה מהארכיון בהצלחה",
	many: (amount) => `${amount} הנחיות הוחזרו מהארכיון בהצלחה`,
}

const documentsCountMessage: ToastCopy = {
	one: "מסמך מצורף אחד",
	many: (amount) => `${amount} מסמכים מצורפים`,
}

export function formatDocumentsCount(amount: number) {
	return count(documentsCountMessage, amount)
}

export const createDiscussionMessage = "הדיון נוצר בהצלחה"

export const updateDiscussionMessage = "פרטי הדיון עודכנו בהצלחה"

export const deleteDiscussionMessage = "הדיון נמחק בהצלחה"

export const copyDiscussionLinkMessage = "הקישור הועתק בהצלחה"

export const CREATE_DISCUSSION_FAILED = "לא הצלחנו ליצור את הדיון. נסה שוב."
export const UPDATE_DISCUSSION_FAILED = "לא הצלחנו לשמור את השינויים. נסה שוב."
export const DELETE_DISCUSSION_FAILED = "לא הצלחנו למחוק את הדיון. נסה שוב."

export const createEnvironmentMessage = "הסביבה נוצרה בהצלחה"

export const updateEnvironmentMessage = "פרטי הסביבה עודכנו בהצלחה"

export const addResponsibleMessage = "האחראי נוסף בהצלחה"

export const updateResponsibleMessage = "פרטי האחראי עודכנו בהצלחה"

export const removeResponsibleMessage = "האחראי הוסר בהצלחה"

export const createAssigneeGroupMessage = "רשימת אחראים נוצרה בהצלחה"

export const updateAssigneeGroupMessage = "רשימת האחראים עודכנה בהצלחה"

export const deleteAssigneeGroupMessage = "רשימת האחראים נמחקה בהצלחה"

export const updatePermissionsMessage = "הרשאות המשתמש עודכנו בהצלחה"

const NO_PERMISSION = "אין לך הרשאה לבצע פעולה זו"
export const DUPLICATE_ENVIRONMENT_NAME =
	"קיימת כבר סביבה בשם זה, נא לבחור שם אחר"
const MISSING_REQUIRED_FIELD = "לא ניתן לשמור, אנא מלא את כל השדות הנדרשים"
const FILE_TOO_LARGE = `גודל הקובץ חורג מ-${formatFileSize(FILE_UPLOAD_LIMIT_MB * 1024 * 1024)}`
export const REQUIRED_ENVIRONMENT_NAME = "שם סביבה הוא שדה חובה"
export const ARCHIVE_FAILED = "ההעברה לארכיון נכשלה"
export const UNDO_ARCHIVE_FAILED = "ביטול ההעברה לארכיון נכשל"
export const MOVE_DOCUMENT_FAILED = "לא הצלחנו להעביר את המסמך. נסה שוב"
export const TECHNICAL_FAILURE = "משהו השתבש בתקשורת"
export const TECHNICAL_FAILURE_SUBTITLE =
	"כדאי לנסות שוב בעוד מספר רגעים אם הבעיה נמשכת, פנו אלינו לעזרה"

export const UNDO_LABEL = "ביטול"

export const FAILURE_BY_STATUS: Partial<Record<number, string>> = {
	[HttpStatusCode.BadRequest]: MISSING_REQUIRED_FIELD,
	[HttpStatusCode.Unauthorized]: NO_PERMISSION,
	[HttpStatusCode.ContentTooLarge]: FILE_TOO_LARGE,
}
