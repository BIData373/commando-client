import styled from "@emotion/styled"
import { createLink } from "@tanstack/react-router"
import { TEST_IDS } from "src/consts/test-ids"
import {
	DiscussionTab,
	formatTabLabel,
} from "src/functions/discussion-screen-utils"

interface DiscussionScreenTabsProps {
	urlName: string
	discussionId: string
	tasksCount: number
	documentsCount: number
}

export function DiscussionScreenTabs({
	urlName,
	discussionId,
	tasksCount,
	documentsCount,
}: DiscussionScreenTabsProps) {
	const params = { urlName, discussionId }

	return (
		<TabsList>
			<TabLink
				data-testid={TEST_IDS.discussionScreen.tab}
				data-entity-id={DiscussionTab.TASKS}
				to="/workspace/$urlName/discussions/$discussionId/tasks"
				params={params}
			>
				{formatTabLabel(DiscussionTab.TASKS, tasksCount)}
			</TabLink>
			<TabLink
				data-testid={TEST_IDS.discussionScreen.tab}
				data-entity-id={DiscussionTab.DOCUMENTS}
				to="/workspace/$urlName/discussions/$discussionId/documents"
				params={params}
			>
				{formatTabLabel(DiscussionTab.DOCUMENTS, documentsCount)}
			</TabLink>
		</TabsList>
	)
}

const TabsList = styled.nav`
  display: flex;
  gap: 24px;
  border-bottom: 1px solid var(--line);
`

// TanStack Router marks the link of the current route with data-status="active"
const TabAnchor = styled.a`
  padding-block: 8px;
  margin-bottom: -1px;
  border-bottom: 2px solid transparent;
  font-size: var(--fs-base);
  line-height: 24px;
  color: var(--text-color-2);
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    color: var(--primary);
  }

  &[data-status="active"] {
    border-bottom-color: var(--primary);
    color: var(--primary);
  }
`

const TabLink = createLink(TabAnchor)
