import { differenceInDays, startOfToday } from "date-fns"
import {
	compact,
	keyBy,
	map,
	mapValues,
	sortBy,
	sumBy,
	uniq,
	uniqBy,
} from "lodash"
import type { TaskRowDto } from "src/api/model"
import { DeadlineType, QuickFilter, WorkspaceStatusType } from "src/api/model"
import { DEADLINE_LABELS } from "../components/shared/DeadlineTag"
import {
	EMPTY_FILTER_LABEL,
	getDeadlineFilterValue,
	isEmptyValue,
} from "../functions/empty-filter"
import { formatSourceLabel } from "../functions/source-utils"
import {
	getAssigneeFilterValue,
	getSourceFilterValue,
	getTagFilterValues,
	getTaskTags,
	hasUnviewedMessages,
	UNVIEWED_MESSAGES_VALUE,
} from "./task-table-utils"

export interface FilterOption {
	value: string
	label: string
	entityId?: number
}

export type FilterOptions =
	| "assignee"
	| "status"
	| "deadlineType"
	| "source"
	| "tags"
	| "lastMessage"

const UNVIEWED_MESSAGES_LABEL = "טרם נצפו בלבד"

export const ACTIVE_QUICK_FILTERS: QuickFilter[] = [
	QuickFilter.overdue,
	QuickFilter.approaching,
	QuickFilter.flagged,
	QuickFilter.unread,
]

export const QUICK_FILTER_LABELS: Record<QuickFilter, string> = {
	[QuickFilter.overdue]: 'חריגה מתג"ב',
	[QuickFilter.approaching]: 'תג"ב מתקרב',
	[QuickFilter.flagged]: "במיקוד",
	[QuickFilter.rolling]: "שוטפות",
	[QuickFilter.unread]: "חדשות",
}

export const QUICK_FILTER_TOOLTIPS: Partial<Record<QuickFilter, string>> = {
	[QuickFilter.approaching]: 'תג"ב בעוד 2 ימים או פחות',
}

export const ARCHIVE_QUICK_FILTERS: QuickFilter[] = [
	QuickFilter.rolling,
	QuickFilter.flagged,
]

const getDashboardFilterKey = "dashboard-filter"

export const dashboardFilterDataTypeKey = `${getDashboardFilterKey}-type`
export const dashboardFilterRangeKey = `${getDashboardFilterKey}-range`

export function matchesAssigneeFilter(
	task: TaskRowDto,
	assigneeNames: string[],
): boolean {
	if (assigneeNames.length === 0) return true

	return task.assignee ? assigneeNames.includes(task.assignee.name) : false
}

export function matchesQuickFilter(
	task: TaskRowDto,
	filter: QuickFilter,
	today: Date = startOfToday(),
): boolean {
	const daysUntil = task.dueDate ? differenceInDays(task.dueDate, today) : null
	const isNotCompleted = task.status.type !== WorkspaceStatusType.COMPLETED
	const isNotImmediate = task.deadlineType !== DeadlineType.IMMEDIATE

	switch (filter) {
		case QuickFilter.overdue:
			return (
				daysUntil !== null && daysUntil < 0 && isNotImmediate && isNotCompleted
			)
		case QuickFilter.approaching:
			return (
				daysUntil !== null &&
				daysUntil >= 0 &&
				daysUntil <= 2 &&
				!(daysUntil < 0 && isNotImmediate) &&
				isNotCompleted
			)
		case QuickFilter.flagged:
			return !!task.flagged
		case QuickFilter.rolling:
			return task.deadlineType === DeadlineType.ROLLING
		case QuickFilter.unread:
			return !task.viewedInTable

		default:
			return false
	}
}

export function countQuickFilters(
	tasks: TaskRowDto[],
): Record<QuickFilter, number> {
	const today = startOfToday()

	return mapValues(keyBy(Object.values(QuickFilter)), (filter) =>
		sumBy(tasks, (task) => Number(matchesQuickFilter(task, filter, today))),
	) as Record<QuickFilter, number>
}

export function countUnreadTasks(tasks: TaskRowDto[]): number {
	return tasks.filter((task) => matchesQuickFilter(task, QuickFilter.unread))
		.length
}

function toFilterOptions(
	values: string[],
	labels?: Record<string, string>,
	entityIds?: Record<string, number>,
): FilterOption[] {
	return sortBy(uniq(values), isEmptyValue).map((value) => ({
		value,
		label: isEmptyValue(value)
			? EMPTY_FILTER_LABEL
			: (labels?.[value] ?? value),
		entityId: entityIds?.[value],
	}))
}

function mapFilterValuesToIds<T extends { id: number }>(
	entities: T[],
	getFilterValue: (entity: T) => string,
): Record<string, number> {
	return mapValues(keyBy(entities, getFilterValue), "id")
}

export function buildFilterOptionsMap(
	tasks: TaskRowDto[],
): Record<FilterOptions, FilterOption[]> {
	return {
		assignee: toFilterOptions(
			tasks.map(getAssigneeFilterValue),
			undefined,
			mapFilterValuesToIds(compact(map(tasks, "assignee")), ({ name }) => name),
		),
		status: uniqBy(compact(map(tasks, "status")), "type").map(
			({ type, name }) => ({ value: type, label: name }),
		),
		deadlineType: toFilterOptions(
			tasks.map(getDeadlineFilterValue),
			DEADLINE_LABELS,
		),
		source: toFilterOptions(
			tasks.map(getSourceFilterValue),
			undefined,
			mapFilterValuesToIds(compact(map(tasks, "source")), (source) =>
				formatSourceLabel(source),
			),
		),
		tags: toFilterOptions(
			tasks.flatMap(getTagFilterValues),
			undefined,
			mapFilterValuesToIds(tasks.flatMap(getTaskTags), ({ name }) => name),
		),
		lastMessage: tasks.some(hasUnviewedMessages)
			? [{ value: UNVIEWED_MESSAGES_VALUE, label: UNVIEWED_MESSAGES_LABEL }]
			: [],
	}
}
