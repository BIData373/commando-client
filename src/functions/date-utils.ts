import { format, parse } from "date-fns"

const DATE_FORMAT = "dd/MM/yyyy"
const DATE_FORMAT_SHORT = "dd/MM/yy"
const ISO_DATE_FORMAT = "yyyy-MM-dd"
const ISO_MONTH_FORMAT = "yyyy-MM"

export function formatDate(date: Date): string {
	return format(date, DATE_FORMAT)
}

export function formatDateShort(date: Date): string {
	return format(date, DATE_FORMAT_SHORT)
}

export function formatIsoDate(date: Date): string {
	return format(date, ISO_DATE_FORMAT)
}

export function formatIsoMonth(date: Date): string {
	return format(date, ISO_MONTH_FORMAT)
}

export function parseDate(dateString: string): Date {
	return parse(dateString, DATE_FORMAT, new Date())
}
