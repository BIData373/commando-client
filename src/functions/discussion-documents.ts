import { filter, orderBy } from "lodash"
import type { SourceAttachmentDto, SourceDto } from "src/api/model"
import { count, type ToastCopy } from "./toast-messages"

const documentsCountMessage: ToastCopy = {
	one: "מסמך מצורף אחד",
	many: (amount) => `${amount} מסמכים מצורפים`,
}

export function formatDocumentsCount(amount: number) {
	return count(documentsCountMessage, amount)
}

export function sortDocumentsNewestFirst(documents: SourceAttachmentDto[]) {
	return orderBy(
		documents,
		[({ createdAt }) => new Date(createdAt).getTime(), "id"],
		["desc", "desc"],
	)
}

/** The documents assignees may see, in the discussion screen's order. */
export function getDistributionDocuments({
	attachments,
}: Pick<SourceDto, "attachments">) {
	return sortDocumentsNewestFirst(filter(attachments, "visibleToAssignees"))
}
