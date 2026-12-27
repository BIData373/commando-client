import {
	type ColumnDef,
	type ColumnFiltersState,
	createColumnHelper,
	type IdentifiedColumnDef,
	type Row,
} from "@tanstack/react-table"
import {
	concat,
	groupBy,
	intersection,
	isString,
	map,
	uniq,
	zipObject,
} from "lodash"
import type { TagDto, TaskRowDto, TaskRowWithWorkspaceDto } from "src/api/model"
import type { AppTableFeatures } from "../consts/table-features"
import {
	EMPTY_FILTER_VALUE,
	getDeadlineFilterValue,
} from "../functions/empty-filter"
import { formatSourceLabel } from "../functions/source-utils"
import { getDeadlineDisplayDate } from "./deadline-utils"

export interface TaskColumnMeta {
	id: keyof TaskRowWithWorkspaceDto
	label: string
}

function toColumnsMeta<
	T extends Partial<Record<keyof TaskRowWithWorkspaceDto, string>>,
>(labels: T): { id: keyof T; label: string }[] {
	return map(labels, (label, id) => ({ id, label })) as {
		id: keyof T
		label: string
	}[]
}

const CONFIGURABLE_COLUMNS_META = toColumnsMeta({
	serialId: 'מס"ד',
	title: "ההנחיה",
	status: "סטטוס",
	assignee: "אחראי",
	deadlineType: 'תג"ב',
	source: "מקור הנחיה",
	lastMessage: "תגובות",
	tags: "תגיות",
	notes: "הערות",
	createdAt: "תאריך יצירה",
	updatedAt: "עודכן ב",
})

export const WORKSPACE_COLUMN_META = toColumnsMeta({
	workspace: "מפקד מנחה",
})

export const PERSONAL_ARCHIVED_COLUMN_META = toColumnsMeta({
	personalArchivedAt: "הועבר לארכיון",
})

export const WORKSPACE_ARCHIVED_COLUMN_META = toColumnsMeta({
	workspaceArchivedAt: "הועבר לארכיון",
})

export const EXTRA_COLUMNS_META = [
	...WORKSPACE_COLUMN_META,
	...PERSONAL_ARCHIVED_COLUMN_META,
	...WORKSPACE_ARCHIVED_COLUMN_META,
]

const TASK_COLUMN_IDS = [
	...CONFIGURABLE_COLUMNS_META.map((c) => c.id),
	...EXTRA_COLUMNS_META.map((c) => c.id),
	"select",
	"actions",
] as const

export const TASK_COLUMN_ID = zipObject(TASK_COLUMN_IDS, TASK_COLUMN_IDS) as {
	[K in (typeof TASK_COLUMN_IDS)[number]]: K
}

export const TASK_COLUMNS_META: TaskColumnMeta[] = [
	...CONFIGURABLE_COLUMNS_META,
	...EXTRA_COLUMNS_META,
]

export const COLUMN_LABELS = Object.fromEntries(
	TASK_COLUMNS_META.map(({ id, label }) => [id, label]),
) as Record<keyof TaskRowWithWorkspaceDto, string>

function multiSelectColumnFilter<TTask extends TaskRowDto>(
	row: Row<AppTableFeatures, TTask>,
	columnId: string,
	filterValue: string[],
): boolean {
	const rowValues = row.getUniqueValues(columnId)
	return !filterValue?.length || filterValue.some((v) => rowValues.includes(v))
}

export const UNVIEWED_MESSAGES_VALUE = "unviewed"

export function hasUnviewedMessages(task: TaskRowDto): boolean {
	return !!task.lastMessage && !task.viewedMessages
}

export function getTaskTags(task: TaskRowDto): TagDto[] {
	return concat(task.tags, task.source?.tags ?? [])
}

export function getTaskTagNames(task: TaskRowDto): string[] {
	return map(getTaskTags(task), "name")
}

export function getAssigneeFilterValue(task: TaskRowDto): string {
	return task.assignee?.name || EMPTY_FILTER_VALUE
}

export function getSourceFilterValue(task: TaskRowDto): string {
	return (task.source && formatSourceLabel(task.source)) || EMPTY_FILTER_VALUE
}

export function getTagFilterValues(task: TaskRowDto): string[] {
	const tagNames = getTaskTagNames(task)
	return tagNames.length ? tagNames : [EMPTY_FILTER_VALUE]
}

function getDeadlineSortTime(task: TaskRowDto) {
	const date = getDeadlineDisplayDate(
		task.deadlineType,
		task.dueDate,
		task.source,
		task.createdAt,
	)
	return date ? new Date(date).getTime() : Infinity
}

// Sort by the date the cell displays, so immediate deadlines (source/created date) sort with their shown value
function compareDeadlines(taskA: TaskRowDto, taskB: TaskRowDto) {
	return getDeadlineSortTime(taskA) - getDeadlineSortTime(taskB) || 0
}

/**
 * Accessor, sorting and filtering shared by the visible table and the headless
 * counting/export tables. Each entry builds its column, merging in per-table options.
 */
export function createTaskColumnDefinitions<TTask extends TaskRowDto>() {
	const columnHelper = createColumnHelper<AppTableFeatures, TTask>()

	function defineColumn<TValue>(
		id: string,
		accessorFn: (row: TTask) => TValue,
		base: IdentifiedColumnDef<AppTableFeatures, TTask, TValue> = {},
	) {
		return (
			options: IdentifiedColumnDef<AppTableFeatures, TTask, TValue> = {},
		) => columnHelper.accessor(accessorFn, { ...base, ...options, id })
	}

	return {
		status: defineColumn(TASK_COLUMN_ID.status, (row) => row.status?.type, {
			sortFn: (rowA, rowB) =>
				(rowA.original.status?.id ?? 0) - (rowB.original.status?.id ?? 0),
			filterFn: multiSelectColumnFilter,
		}),
		assignee: defineColumn(
			TASK_COLUMN_ID.assignee,
			(row) => row.assignee?.name,
			{
				sortFn: "text",
				getUniqueValues: (row) => [getAssigneeFilterValue(row)],
				filterFn: multiSelectColumnFilter,
			},
		),
		tags: defineColumn(
			TASK_COLUMN_ID.tags,
			(row) => uniq(getTaskTagNames(row)),
			{
				filterFn: multiSelectColumnFilter,
				getUniqueValues: getTagFilterValues,
			},
		),
		deadlineType: defineColumn(
			TASK_COLUMN_ID.deadlineType,
			(row) => row.deadlineType,
			{
				sortFn: (rowA, rowB) => compareDeadlines(rowA.original, rowB.original),
				getUniqueValues: (row) => [getDeadlineFilterValue(row)],
				filterFn: multiSelectColumnFilter,
			},
		),
		source: defineColumn(
			TASK_COLUMN_ID.source,
			(row) => row.source && formatSourceLabel(row.source),
			{
				sortFn: "text",
				getUniqueValues: (row) => [getSourceFilterValue(row)],
				filterFn: multiSelectColumnFilter,
			},
		),
		lastMessage: defineColumn(
			TASK_COLUMN_ID.lastMessage,
			(row) => (hasUnviewedMessages(row) ? UNVIEWED_MESSAGES_VALUE : undefined),
			{ filterFn: multiSelectColumnFilter },
		),
		createdAt: defineColumn(TASK_COLUMN_ID.createdAt, (row) => row.createdAt, {
			sortFn: "datetime",
		}),
		updatedAt: defineColumn(TASK_COLUMN_ID.updatedAt, (row) => row.updatedAt, {
			sortFn: "datetime",
		}),
	}
}

export function buildCountingColumns<TTask extends TaskRowDto>(
	extraColumns: ColumnDef<AppTableFeatures, TTask>[] = [],
): ColumnDef<AppTableFeatures, TTask>[] {
	return createColumnHelper<AppTableFeatures, TTask>().columns([
		...Object.values(createTaskColumnDefinitions<TTask>()).map((define) =>
			define(),
		),
		...extraColumns,
	])
}

/** Keeps the per-assignee rows of a task adjacent so their shared cells can span, preserving first-appearance order. */
export function groupRowsByTask<TTask extends TaskRowDto>(
	tasks: TTask[],
): TTask[] {
	const rowsByTaskId = groupBy(tasks, "id")

	return uniq(map(tasks, "id")).flatMap((id) => rowsByTaskId[id])
}

export function getColumnFilterStrings(
	columnFilters: ColumnFiltersState,
	id: string,
): string[] {
	const value = columnFilters.find((column) => column.id === id)?.value

	return Array.isArray(value) ? value.filter(isString) : []
}

/** return column filter only with allowed values */
export function getEnumColumnFilter<T extends string>(
	columnFilters: ColumnFiltersState,
	id: string,
	allowedValues: readonly T[],
): T[] {
	const values = getColumnFilterStrings(columnFilters, id)

	return allowedValues.filter((allowed) => values.includes(allowed))
}

export function buildUrlColumnFilters(
	statusFilter: string[],
	deadlineTypeFilter: string[],
	assigneeFilter: string[],
): ColumnFiltersState {
	return [
		...(statusFilter.length
			? [{ id: TASK_COLUMN_ID.status, value: statusFilter }]
			: []),
		...(deadlineTypeFilter.length
			? [{ id: TASK_COLUMN_ID.deadlineType, value: deadlineTypeFilter }]
			: []),
		...(assigneeFilter.length
			? [{ id: TASK_COLUMN_ID.assignee, value: assigneeFilter }]
			: []),
	]
}

/** Shared empty defaults: a fresh `[]` or `new Set()` per render would invalidate every memo keyed on it */
export const EMPTY_LIST: never[] = []

export const EMPTY_SET = new Set<never>()

export const CONFIGURABLE_COLUMNS = CONFIGURABLE_COLUMNS_META.filter(
	(c) => c.id !== TASK_COLUMN_ID.serialId,
)

export const DEFAULT_COLUMN_ORDER = CONFIGURABLE_COLUMNS.map((c) => c.id)

export function reconcileColumnOrder(
	storedOrder: (keyof TaskRowWithWorkspaceDto)[],
	knownIds: (keyof TaskRowWithWorkspaceDto)[],
): (keyof TaskRowWithWorkspaceDto)[] {
	return knownIds.reduce(
		(result, id, index) => {
			if (!result.includes(id)) {
				const cursor = index === 0 ? 0 : result.indexOf(knownIds[index - 1]) + 1

				result.splice(cursor, 0, id)
			}

			return result
		},
		intersection(storedOrder, knownIds),
	)
}

export function hiddenColumnsExcept<TId extends string>(
	visibleColumns: TId[],
): Set<TId> {
	const visible = new Set(visibleColumns)
	return new Set(
		DEFAULT_COLUMN_ORDER.filter((id) => !visible.has(id as TId)) as TId[],
	)
}

export const DISABLED_CLICK_COLUMNS = new Set<string>([
	TASK_COLUMN_ID.assignee,
	TASK_COLUMN_ID.status,
	TASK_COLUMN_ID.actions,
	TASK_COLUMN_ID.select,
])

// FIX Remove?
export const TASK_ROW_ID_SEPARATOR = "_"

export const HAS_ASSIGNEE_DATA_ATTR = "data-has-assignee"

export const WORKSPACE_DEFAULT_HIDDEN = new Set<keyof TaskRowWithWorkspaceDto>([
	TASK_COLUMN_ID.notes,
	TASK_COLUMN_ID.updatedAt,
])

export const ARCHIVE_DEFAULT_HIDDEN = new Set<keyof TaskRowWithWorkspaceDto>([
	TASK_COLUMN_ID.tags,
	...WORKSPACE_DEFAULT_HIDDEN,
])
