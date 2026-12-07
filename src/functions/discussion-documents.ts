import { sortBy } from "lodash"
import type { SourceDto } from "src/api/model"
import { count, type ToastCopy } from "./toast-messages"

// FIX Replace with the generated orval types once the server exposes discussion documents
export const DiscussionDocumentType = {
	DISTRIBUTION: "DISTRIBUTION",
	INTERNAL: "INTERNAL",
} as const

export type DiscussionDocumentType =
	(typeof DiscussionDocumentType)[keyof typeof DiscussionDocumentType]

export interface DiscussionDocument {
	id: number
	name: string
	type: DiscussionDocumentType
	order: number
}

export type SourceWithDocuments = SourceDto & {
	documents?: DiscussionDocument[]
}

const documentsCountMessage: ToastCopy = {
	one: "מסמך מצורף אחד",
	many: (amount) => `${amount} מסמכים מצורפים`,
}

export function formatDocumentsCount(amount: number) {
	return count(documentsCountMessage, amount)
}

/** Distribution documents in the discussion screen's order — internal ones are never shown. */
export function getDistributionDocuments(
	source: SourceWithDocuments,
): DiscussionDocument[] {
	const documents = source.documents

	if (documents) {
		return sortBy(
			documents.filter(
				({ type }) => type === DiscussionDocumentType.DISTRIBUTION,
			),
			"order",
		)
	}

	// Until the server sends documents, the discussion summary file is the only one
	// TODO(multi-attachments): takes only the first attachment
	const [attachment] = source.attachments

	if (attachment) {
		return [
			{
				id: attachment.id,
				name: attachment.name,
				type: DiscussionDocumentType.DISTRIBUTION,
				order: 0,
			},
		]
	}

	return []
}
