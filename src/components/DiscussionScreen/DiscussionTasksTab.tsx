import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { Outlet } from "@tanstack/react-router"
import { values } from "lodash"
import { useEffect, useState } from "react"
import { PermissionType, type TaskRowDto } from "src/api/model"
import {
	getGetSourceQueryKey,
	getListSourcesQueryKey,
	useGetSource,
} from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import {
	DISCUSSION_COLUMN_ORDER,
	NO_HIDDEN_COLUMNS,
} from "src/functions/discussion-screen-utils"
import { findExtractionAttachment } from "src/hooks/useDiscussionTaskExtraction"
import { useDiscussionTasks } from "src/hooks/useDiscussionTasks"
import { useOpenTask } from "src/hooks/useOpenTask"
import { useTaskArchive } from "src/hooks/useTaskArchive"
import {
	TasksFiltersProvider,
	useTasksFilters,
} from "src/providers/TasksFiltersProvider"
import { LocalUserViewProvider } from "src/providers/UserViewProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries } from "src/query-client"
import { LoadingSpinner } from "../shared/LoadingSpinner"
import { TaskTable } from "../Tasks/TaskTable"
import { TooltipProvider } from "../ui/tooltip"
import { ArchivedTasksGroupHeader } from "./ArchivedTasksGroupHeader"
import { CreateDiscussionTasksModal } from "./CreateDiscussionTasksModal"
import { DiscussionTasksEmptyState } from "./DiscussionTasksEmptyState"
import { DiscussionTasksToolbar } from "./DiscussionTasksToolbar"

interface DiscussionTasksTabProps {
	discussionId: string
}

interface CreateTasksRequest {
	extractionFile?: File
}

/** Column choices live only while the tab is open: nothing is saved as a preference. */
export function DiscussionTasksTab({ discussionId }: DiscussionTasksTabProps) {
	return (
		<LocalUserViewProvider
			defaultColumnOrder={DISCUSSION_COLUMN_ORDER}
			defaultHiddenColumns={NO_HIDDEN_COLUMNS}
		>
			<TasksFiltersProvider>
				<TooltipProvider>
					<DiscussionTasksContent sourceId={Number(discussionId)} />
				</TooltipProvider>
			</TasksFiltersProvider>
			<Outlet />
		</LocalUserViewProvider>
	)
}

interface DiscussionTasksContentProps {
	sourceId: number
}

function DiscussionTasksContent({ sourceId }: DiscussionTasksContentProps) {
	const {
		workspace: { id: workspaceId, permissionType },
		statuses,
	} = useWorkspace()
	const { data: source } = useGetSource({ id: sourceId })
	const { active, archived, isLoading, listQueryKey } =
		useDiscussionTasks(sourceId)
	const { archive, unarchive } = useTaskArchive({ listQueryKey, workspaceId })
	const { columnOrder, hiddenColumns } = useTasksFilters()
	const { openTask, editTask } = useOpenTask(
		"/workspace/$urlName/discussions/$discussionId/tasks/$taskId",
	)

	// Open on every visit to the discussion: the collapsed state is not remembered
	const [isArchiveOpen, archiveHandlers] = useDisclosure(true)
	const [createTasksRequest, setCreateTasksRequest] =
		useState<CreateTasksRequest | null>(null)

	const canManage = permissionType === PermissionType.MANAGER
	const statusList = values(statuses)
	const hasActive = active.length > 0
	const hasArchived = archived.length > 0

	// An extraction left the discussion as a draft, such as after a refresh mid-extraction: pick it up
	// biome-ignore lint/correctness/useExhaustiveDependencies: checked once per discussion, when it loads
	useEffect(() => {
		if (canManage && source && findExtractionAttachment(source)) {
			setCreateTasksRequest({})
		}
	}, [source?.id])

	function getPermissionType() {
		return permissionType
	}

	function handleChangeSuccess() {
		invalidateQueries([
			listQueryKey,
			getGetSourceQueryKey({ id: sourceId }),
			getListSourcesQueryKey({ workspaceId }),
		])
	}

	function handleCreate() {
		setCreateTasksRequest({})
	}

	function handleExtract(extractionFile: File) {
		setCreateTasksRequest({ extractionFile })
	}

	function handleCloseCreate() {
		setCreateTasksRequest(null)
	}

	if (isLoading || !source) {
		return <LoadingSpinner />
	}

	// The discussion has no workspace column, so its column ids are all task row keys
	const sharedTableProps = {
		columnOrder: columnOrder as (keyof TaskRowDto)[],
		hiddenColumns: hiddenColumns as Set<keyof TaskRowDto>,
		statuses: statusList,
		getPermissionType,
		onClick: openTask,
		onEdit: editTask,
		onChangeSuccess: handleChangeSuccess,
		allowDelete: canManage,
		bare: true,
	}

	return (
		<Root data-testid={TEST_IDS.discussionScreen.tasksTab}>
			{(hasActive || hasArchived) && (
				<DiscussionTasksToolbar
					activeTasks={active}
					archivedTasks={archived}
					exportFilePrefix={source.name}
				/>
			)}

			<TableCard>
				{(hasActive || !hasArchived) && (
					<TaskTable
						{...sharedTableProps}
						tasks={active}
						onArchive={canManage ? archive : undefined}
						emptyState={
							hasArchived ? null : (
								<DiscussionTasksEmptyState
									canManage={canManage}
									onCreate={handleCreate}
									onExtract={handleExtract}
								/>
							)
						}
					/>
				)}

				{hasArchived && (
					<>
						{!hasActive && (
							<TaskTable {...sharedTableProps} tasks={[]} emptyState={null} />
						)}
						<ArchivedTasksGroupHeader
							count={archived.length}
							isOpen={isArchiveOpen}
							onToggle={archiveHandlers.toggle}
						/>
						{isArchiveOpen && (
							<TaskTable
								{...sharedTableProps}
								tasks={archived}
								showHeader={false}
								onUnarchive={canManage ? unarchive : undefined}
							/>
						)}
					</>
				)}
			</TableCard>

			{createTasksRequest && (
				<CreateDiscussionTasksModal
					source={source}
					extractionFile={createTasksRequest.extractionFile}
					onClose={handleCloseCreate}
				/>
			)}
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

const TableCard = styled.div`
  border-radius: 8px;
  border: 0.5px solid var(--Background-color-bg-text-active);
  background: var(--background);
  box-shadow: var(--card-shadow-default);
  overflow: hidden;
`
