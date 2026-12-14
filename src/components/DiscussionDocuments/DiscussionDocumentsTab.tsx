import styled from "@emotion/styled"
import { useState } from "react"
import { PermissionType } from "../../api/model"
import { TEST_IDS } from "../../consts/test-ids"
import { MOBILE_MEDIA_QUERY } from "../../hooks/use-mobile"
import {
	type DocumentGroupData,
	useDiscussionDocuments,
} from "../../hooks/useDiscussionDocuments"
import { useWorkspace } from "../../providers/WorkspaceProvider"
import { useDiscussionDocumentsStore } from "../../store/discussion-documents-store"
import { DocumentsGroup, type LimitAlertData } from "./DocumentsGroup"

interface GroupLimitAlert extends LimitAlertData {
	visibleToAssignees: boolean
}

interface DiscussionDocumentsTabProps {
	sourceId: number
}

export function DiscussionDocumentsTab({
	sourceId,
}: DiscussionDocumentsTabProps) {
	const {
		workspace: { permissionType },
	} = useWorkspace()
	const canManage = permissionType === PermissionType.MANAGER
	const { isFound, internal, distribution, usedSlots, remainingSlots } =
		useDiscussionDocuments(sourceId)
	const startUploads = useDiscussionDocumentsStore(
		(state) => state.startUploads,
	)
	const [limitAlert, setLimitAlert] = useState<GroupLimitAlert | null>(null)
	const isLimitReached = remainingSlots === 0

	/** All or nothing: a selection past the limit uploads no file at all (section 5ג). */
	function handleFilesSelected(files: File[], visibleToAssignees: boolean) {
		if (files.length === 0) {
			return
		}

		if (files.length > remainingSlots) {
			setLimitAlert({
				visibleToAssignees,
				existingCount: usedSlots,
				selectedCount: files.length,
			})
			return
		}

		setLimitAlert(null)
		startUploads(sourceId, files, visibleToAssignees)
	}

	function handleCloseLimitAlert() {
		setLimitAlert(null)
	}

	function renderGroup(group: DocumentGroupData) {
		const groupAlert =
			limitAlert?.visibleToAssignees === group.visibleToAssignees
				? limitAlert
				: null

		function handleGroupFilesSelected(files: File[]) {
			handleFilesSelected(files, group.visibleToAssignees)
		}

		return (
			<DocumentsGroup
				group={group}
				canManage={canManage}
				isLimitReached={isLimitReached}
				limitAlert={groupAlert}
				onCloseLimitAlert={handleCloseLimitAlert}
				onFilesSelected={handleGroupFilesSelected}
			/>
		)
	}

	if (!isFound) {
		return null
	}

	return (
		<Root data-testid={TEST_IDS.discussionDocuments.page}>
			{renderGroup(internal)}
			{renderGroup(distribution)}
		</Root>
	)
}

const Root = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 24px;

  ${MOBILE_MEDIA_QUERY} {
    grid-template-columns: minmax(0, 1fr);
  }
`
