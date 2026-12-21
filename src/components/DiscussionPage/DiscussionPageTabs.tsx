import styled from "@emotion/styled"
import { createLink } from "@tanstack/react-router"
import { sum, values } from "lodash"
import { useGetSource } from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import {
	DiscussionTab,
	formatTabLabel,
} from "src/functions/discussion-page-utils"
import { useDiscussionDocuments } from "src/hooks/useDiscussionDocuments"
import { useWorkspace } from "src/providers/WorkspaceProvider"

interface DiscussionPageTabsProps {
	sourceId: number
}

export function DiscussionPageTabs({ sourceId }: DiscussionPageTabsProps) {
	const {
		workspace: { urlName },
	} = useWorkspace()
	const { data: tasksCount = 0 } = useGetSource({ id: sourceId }, undefined, {
		query: { select: (source) => sum(values(source.taskCounts)) },
	})
	const { totalCount: documentsCount } = useDiscussionDocuments(sourceId)
	const params = { urlName, discussionId: String(sourceId) }

	return (
		<TabsList>
			<TabLink
				data-testid={TEST_IDS.discussionPage.tab}
				data-entity-id={DiscussionTab.TASKS}
				to="/workspace/$urlName/discussions/$discussionId/tasks"
				params={params}
			>
				{formatTabLabel(DiscussionTab.TASKS, tasksCount)}
			</TabLink>
			<TabLink
				data-testid={TEST_IDS.discussionPage.tab}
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
