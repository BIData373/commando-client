import styled from "@emotion/styled"
import { Outlet, useNavigate, useRouter } from "@tanstack/react-router"
import { useState } from "react"
import { useGetSource } from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import { useWorkspaceMismatchError } from "src/hooks/useWorkspaceMismatchError"
import { useErrorHandler } from "src/providers/ErrorModalProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { LoadingSpinner } from "../shared/LoadingSpinner"
import { WorkspaceTabs } from "../WorkspaceTabs"
import { DiscussionHeader } from "./DiscussionHeader"
import { DiscussionPageTabs } from "./DiscussionPageTabs"

interface DiscussionPageProps {
	discussionId: string
}

export function DiscussionPage({ discussionId }: DiscussionPageProps) {
	const sourceId = Number(discussionId)
	const navigate = useNavigate()
	const router = useRouter()
	const {
		workspace: { urlName },
	} = useWorkspace()

	const { data: source, isFetched, error } = useGetSource({ id: sourceId })
	// Read on entry: later tab and task panel navigations don't carry it
	const [returnTo] = useState(() => router.history.location.state.returnTo)

	// A deleted, foreign or forbidden discussion shows the app's error page
	useErrorHandler(error?.status)
	useWorkspaceMismatchError(isFetched, source)

	function handleBack() {
		if (returnTo) {
			navigate({ href: returnTo })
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
				<Page data-testid={TEST_IDS.discussionPage.page}>
					<DiscussionHeader
						sourceId={sourceId}
						onBack={handleBack}
						onDeleted={handleDeleted}
					/>
					<DiscussionPageTabs sourceId={sourceId} />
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
