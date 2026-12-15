import styled from "@emotion/styled"
import { useState } from "react"
import { PermissionType } from "../../api/model"
import { TEST_IDS } from "../../consts/test-ids"
import { getGroupKey } from "../../functions/discussion-document-copy"
import { MOBILE_MEDIA_QUERY } from "../../hooks/use-mobile"
import { useDiscussionDocuments } from "../../hooks/useDiscussionDocuments"
import { useWorkspace } from "../../providers/WorkspaceProvider"
import { startUploads } from "../../store/discussion-documents-store"
import { DocumentsGroup, type LimitAlertData } from "./DocumentsGroup"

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
	const [limitAlert, setLimitAlert] = useState<LimitAlertData | null>(null)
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

	return (
		isFound && (
			<Root data-testid={TEST_IDS.discussionDocuments.page}>
				{[internal, distribution].map((group) => (
					<DocumentsGroup
						key={getGroupKey(group.visibleToAssignees)}
						group={group}
						canManage={canManage}
						isLimitReached={isLimitReached}
						limitAlert={limitAlert}
						onCloseLimitAlert={handleCloseLimitAlert}
						onFilesSelected={handleFilesSelected}
					/>
				))}
			</Root>
		)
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
