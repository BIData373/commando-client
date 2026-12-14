import styled from "@emotion/styled"
import { Outlet, useNavigate, useSearch } from "@tanstack/react-router"
import { sum, values } from "lodash"
import { PermissionType } from "src/api/model"
import { useGetSource } from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import { useDiscussionBack } from "src/hooks/useDiscussionBack"
import { useDiscussionDocuments } from "src/hooks/useDiscussionDocuments"
import { useWorkspaceMismatchError } from "src/hooks/useWorkspaceMismatchError"
import { useErrorHandler } from "src/providers/ErrorModalProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { DiscussionDetailsModal } from "../Discussions/DiscussionDetailsModal"
import { LoadingSpinner } from "../shared/LoadingSpinner"
import { WorkspaceTabs } from "../WorkspaceTabs"
import { DiscussionHeader } from "./DiscussionHeader"
import { DiscussionTabs } from "./DiscussionTabs"

interface DiscussionPageProps {
	discussionId: string
}

export function DiscussionPage({ discussionId }: DiscussionPageProps) {
	const sourceId = Number(discussionId)
	const navigate = useNavigate()
	const {
		workspace: { urlName, permissionType },
	} = useWorkspace()

	const { data: source, isFetched, error } = useGetSource({ id: sourceId })
	const { totalCount: documentsCount } = useDiscussionDocuments(sourceId)
	const { goBack } = useDiscussionBack(sourceId)
	const { edit } = useSearch({
		from: "/workspace/$urlName/discussions/$discussionId",
	})

	// A deleted, foreign or forbidden discussion shows the app's error page
	useErrorHandler(error?.status)
	useWorkspaceMismatchError(isFetched, source)

	const canManage = permissionType === PermissionType.MANAGER

	function closeEdit() {
		navigate({ to: ".", search: ({ edit, ...search }) => search })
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
						onBack={goBack}
						onDeleted={handleDeleted}
					/>
					<DiscussionTabs
						urlName={urlName}
						discussionId={discussionId}
						tasksCount={sum(values(source.taskCounts))}
						documentsCount={documentsCount}
					/>
					<TabContent data-scroll-restoration-id="discussion-screen-tab">
						<Outlet />
					</TabContent>
					{edit && canManage && (
						<DiscussionDetailsModal sourceId={sourceId} onClose={closeEdit} />
					)}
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
