import { orderBy } from "lodash"
import type { SourceAttachmentDto } from "../api/model"
import { useGetSource } from "../api/source/source"
import { MAX_DISCUSSION_DOCUMENTS } from "../functions/discussion-document-copy"
import { sortDocumentsNewestFirst } from "../functions/discussion-documents"
import {
	type DocumentUpload,
	useDiscussionDocumentsStore,
} from "../store/discussion-documents-store"

export interface DocumentGroupData {
	visibleToAssignees: boolean
	documents: SourceAttachmentDto[]
	uploads: DocumentUpload[]
}

export function useDiscussionDocuments(sourceId: number) {
	const { data: source } = useGetSource({ id: sourceId })
	const uploads = useDiscussionDocumentsStore((state) => state.uploads)
	const pendingDeletionIds = useDiscussionDocumentsStore(
		(state) => state.pendingDeletionIds,
	)

	const documents = (source?.attachments ?? []).filter(
		({ id }) => !pendingDeletionIds.includes(id),
	)
	const sourceUploads = uploads.filter((upload) => upload.sourceId === sourceId)

	// Uploads in progress count toward the limit; failed ones too, since "retry" would add them
	const usedSlots = documents.length + sourceUploads.length
	const remainingSlots = Math.max(0, MAX_DISCUSSION_DOCUMENTS - usedSlots)

	function getGroup(visibleToAssignees: boolean): DocumentGroupData {
		return {
			visibleToAssignees,
			documents: sortDocumentsNewestFirst(
				documents.filter(
					(document) => document.visibleToAssignees === visibleToAssignees,
				),
			),
			uploads: orderBy(
				sourceUploads.filter(
					(upload) => upload.visibleToAssignees === visibleToAssignees,
				),
				"startedAt",
				"desc",
			),
		}
	}

	return {
		isFound: !!source,
		internal: getGroup(false),
		distribution: getGroup(true),
		totalCount: documents.length,
		usedSlots,
		remainingSlots,
	}
}
