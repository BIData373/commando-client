import styled from "@emotion/styled"
import { useQueryClient } from "@tanstack/react-query"
import {
	createContext,
	type PropsWithChildren,
	useContext,
	useState,
} from "react"
import type { TaskRowWithWorkspaceDto, UserViewDto } from "src/api/model"
import { Device } from "src/api/model/device"
import { DiscussionsSort } from "src/api/model/discussions-sort"
import { DistributionTab } from "src/api/model/distribution-tab"
import { QuickFilter } from "src/api/model/quick-filter"
import {
	useGetUserView,
	useUpsertUserView as useMutateUserView,
} from "src/api/user-view/user-view"
import { Spinner } from "src/components/ui/spinner"
import { IS_MOBILE_DEVICE } from "src/hooks/use-mobile"

export interface UserViewContext {
	view: UserViewDto
	updateView(nextView: UserViewDto): void
	defaultColumnOrder: (keyof TaskRowWithWorkspaceDto)[]
}

const UserViewContext = createContext<UserViewContext | null>(null)

interface UserViewProviderProps extends PropsWithChildren {
	workspaceId?: number
	defaultColumnOrder: (keyof TaskRowWithWorkspaceDto)[]
	defaultHiddenColumns: Set<keyof TaskRowWithWorkspaceDto>
}

function buildDefaultView(
	defaultColumnOrder: (keyof TaskRowWithWorkspaceDto)[],
	defaultHiddenColumns: Set<keyof TaskRowWithWorkspaceDto>,
) {
	return {
		table: {
			sorting: [],
			columnFilters: [],
			quickFilter: [],
			columnVisibility: {
				columnOrder: [...defaultColumnOrder],
				hiddenColumns: [...defaultHiddenColumns],
			},
		},
		dashboard: {
			distributionTab: DistributionTab.load,
			focusedInstructionsTab: QuickFilter.flagged,
			assigneeFilter: [],
		},
		discussions: {
			sort: DiscussionsSort.DATE_DESC,
			tags: [],
			collapsedGroups: [],
		},
	}
}

export function UserViewProvider({
	children,
	workspaceId,
	defaultColumnOrder,
	defaultHiddenColumns,
}: UserViewProviderProps) {
	const queryClient = useQueryClient()
	const defaultView = buildDefaultView(defaultColumnOrder, defaultHiddenColumns)

	const device = IS_MOBILE_DEVICE ? Device.MOBILE : Device.DESKTOP
	const {
		data: userView,
		isLoading,
		queryKey: userViewQueryKey,
	} = useGetUserView(
		{ workspaceId, device },
		{
			query: {
				select: (data) => ({
					table: { ...defaultView.table, ...data.table },
					dashboard: { ...defaultView.dashboard, ...data.dashboard },
					discussions: { ...defaultView.discussions, ...data.discussions },
				}),
			},
		},
	)

	const view = userView ?? defaultView

	const { mutate: mutateUserView } = useMutateUserView({
		mutation: {
			networkMode: "always",
			onMutate: ({ data }) => {
				const previousView =
					queryClient.getQueryData<UserViewDto>(userViewQueryKey)

				queryClient.setQueryData<UserViewDto>(userViewQueryKey, data.view)

				return { previousView }
			},
			onError: (_error, _variables, context) => {
				if (context?.previousView) {
					queryClient.setQueryData<UserViewDto>(
						userViewQueryKey,
						context.previousView,
					)
				}
			},
		},
	})

	function updateView(nextView: UserViewDto) {
		mutateUserView({ data: { workspaceId, device, view: nextView } })
	}

	return isLoading ? (
		<LoadingContainer>
			<Spinner />
		</LoadingContainer>
	) : (
		<UserViewContext.Provider
			value={{
				view,
				updateView,
				defaultColumnOrder,
			}}
		>
			{children}
		</UserViewContext.Provider>
	)
}

/** The same view, kept in memory only: nothing the user changes is saved. */
export function LocalUserViewProvider({
	children,
	defaultColumnOrder,
	defaultHiddenColumns,
}: Omit<UserViewProviderProps, "workspaceId">) {
	const [view, setView] = useState<UserViewDto>(() =>
		buildDefaultView(defaultColumnOrder, defaultHiddenColumns),
	)

	return (
		<UserViewContext.Provider
			value={{ view, updateView: setView, defaultColumnOrder }}
		>
			{children}
		</UserViewContext.Provider>
	)
}

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 100%;
`

export function useUserView() {
	const context = useContext(UserViewContext)

	if (!context) {
		throw new Error("useUserView must be used inside UserViewProvider")
	}

	return context
}
