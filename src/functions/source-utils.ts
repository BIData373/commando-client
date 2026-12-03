import { chain } from "lodash"
import type { SourceDto } from "src/api/model"
import { formatDate, formatDateShort } from "./date-utils"

/** Discussions whose name or dd/mm/yy date contains the query, newest date first */
export function searchDiscussions<T extends SourceDto>(
	discussions: T[],
	query: string,
): T[] {
	const normalizedQuery = query.trim().toLowerCase()

	return chain(discussions)
		.filter(
			({ name, date }) =>
				name.toLowerCase().includes(normalizedQuery) ||
				(date !== null && formatDateShort(date).includes(normalizedQuery)),
		)
		.orderBy("date", "desc")
		.value()
}

export function formatSourceLabel(source: SourceDto, short = true): string {
	if (!source.date) {
		return source.name
	}

	const dateString = short
		? formatDateShort(source.date)
		: formatDate(source.date)

	return [source.name, dateString].join(" | ")
}
