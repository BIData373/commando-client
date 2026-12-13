import { orderBy } from "lodash"
import type { SourceAttachmentDto } from "../api/model"
import { useGetSource } from "../api/source/source"
import {
	MAX_DISCUSSION_DOCUMENTS,
	sortDocumentsNewestFirst,
} from "../functions/discussion-document-utils"
import { useMockDocuments } from "../store/discussion-documents-mock"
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
	const { data: source, isLoading } = useGetSource({ id: sourceId })
	const { uploads, pendingDeletionIds } = useDiscussionDocumentsStore()
	// TEMPORARY: see discussion-documents-mock.ts
	const mockDocuments = useMockDocuments(sourceId)

	// TODO(product): files uploaded only for AI extraction are attachments too and are not filtered out yet
	const documents = [...(source?.attachments ?? []), ...mockDocuments].filter(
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
		isLoading,
		isFound: !!source,
		internal: getGroup(false),
		distribution: getGroup(true),
		totalCount: documents.length,
		usedSlots,
		remainingSlots,
	}
}
