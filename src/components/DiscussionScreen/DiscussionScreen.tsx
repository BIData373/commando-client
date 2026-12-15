import styled from "@emotion/styled"
import { Outlet, useNavigate, useRouter } from "@tanstack/react-router"
import { sum, values } from "lodash"
import { useState } from "react"
import { PermissionType } from "src/api/model"
import { useGetSource } from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import { useDiscussionDocuments } from "src/hooks/useDiscussionDocuments"
import { useWorkspaceMismatchError } from "src/hooks/useWorkspaceMismatchError"
import { useErrorHandler } from "src/providers/ErrorModalProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { LoadingSpinner } from "../shared/LoadingSpinner"
import { WorkspaceTabs } from "../WorkspaceTabs"
import { DiscussionHeader } from "./DiscussionHeader"
import { DiscussionScreenTabs } from "./DiscussionScreenTabs"

interface DiscussionScreenProps {
	discussionId: string
}

export function DiscussionScreen({ discussionId }: DiscussionScreenProps) {
	const sourceId = Number(discussionId)
	const navigate = useNavigate()
	const router = useRouter()
	const {
		workspace: { urlName, permissionType },
	} = useWorkspace()

	const { data: source, isFetched, error } = useGetSource({ id: sourceId })
	const { totalCount: documentsCount } = useDiscussionDocuments(sourceId)
	// The screen stays mounted across tabs and task panels, so this is the discussion's first entry
	const [entryIndex] = useState(() => router.history.location.state.__TSR_index)

	// A deleted, foreign or forbidden discussion shows the app's error page
	useErrorHandler(error?.status)
	useWorkspaceMismatchError(isFetched, source)

	const canManage = permissionType === PermissionType.MANAGER

	/** Leaves for the screen the discussion was entered from, or the list when opened directly. */
	function handleBack() {
		if (entryIndex > 0) {
			router.history.go(
				entryIndex - 1 - router.history.location.state.__TSR_index,
			)
			return
		}

		navigate({ to: "/workspace/$urlName/discussions", params: { urlName } })
	}

	function handleDeleted() {
		navigate({
			to: "/workspace/$urlName/discussions",
			params: { urlName },
			replace: true,
		})
	}

	return (
		<>
			<WorkspaceTabs />
			{source ? (
				<Page data-testid={TEST_IDS.discussionScreen.page}>
					<DiscussionHeader
						source={source}
						canManage={canManage}
						onBack={handleBack}
						onDeleted={handleDeleted}
					/>
					<DiscussionScreenTabs
						urlName={urlName}
						discussionId={discussionId}
						tasksCount={sum(values(source.taskCounts))}
						documentsCount={documentsCount}
					/>
					<TabContent data-scroll-restoration-id="discussion-screen-tab">
						<Outlet />
					</TabContent>
				</Page>
			) : (
				<Page>
					<LoadingSpinner />
				</Page>
			)}
		</>
	)
}

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  min-height: 0;
  padding-block: 24px;
  box-sizing: border-box;
`

const TabContent = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
`
