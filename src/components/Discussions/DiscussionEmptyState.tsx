import styled from "@emotion/styled"
import type { ComponentProps } from "react"
import { useListSources } from "src/api"
import { PermissionType } from "src/api/model"
import emptyState from "src/assets/empty-states/empty-state.svg"
import noResultsFound from "src/assets/empty-states/no-results-found.svg"
import { TEST_IDS } from "src/consts/test-ids"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { CreateButton } from "../shared/CreateButton"
import { EmptyCardState } from "../shared/EmptyCardState"

type EmptyStateProps = ComponentProps<typeof EmptyCardState>

interface DisucssionEmptyStateProps {
	onCreate(): void
	onClearFilters(): void
}

export function DisucssionEmptyState({
	onCreate,
	onClearFilters,
}: DisucssionEmptyStateProps) {
	const { workspace } = useWorkspace()
	const isManager = workspace.permissionType === PermissionType.MANAGER
	const { data: discussions = [] } = useListSources({
		workspaceId: workspace.id,
	})
	const hasNoDiscussions = discussions.length === 0

	const noDiscussionsProps: EmptyStateProps = {
		imgSrc: emptyState,
		title: "טרם נוצרו דיונים",
		description: isManager ? undefined : "דיונים שייווצרו בסביבה יוצגו כאן",
		action: isManager && (
			<CreateButton
				data-testid={TEST_IDS.discussions.createFirstButton}
				label="צור דיון ראשון"
				onClick={onCreate}
			/>
		),
	}

	const noResultsProps: EmptyStateProps = {
		imgSrc: noResultsFound,
		title: "לא נמצאו דיונים",
		description: "נסה לשנות את החיפוש או לנקות את המסננים",
		action: (
			<ClearButton
				data-testid={TEST_IDS.discussions.clearFiltersButton}
				type="button"
				onClick={onClearFilters}
			>
				נקה חיפוש ומסננים
			</ClearButton>
		),
	}

	return (
		<EmptyState {...(hasNoDiscussions ? noDiscussionsProps : noResultsProps)} />
	)
}

const EmptyState = styled(EmptyCardState)`
  gap: 16px;
  padding: 160px 0 40px;

  img {
    width: 120px;
    height: 104px;
    aspect-ratio: auto;
  }

  p {
    line-height: 28px;
    color: var(--text-color-2);
  }

  div {
    font-size: 16px;
    color: var(--text-color);
  }
`

const ClearButton = styled.button`
  height: 34px;
  min-width: 194px;
  padding-inline: 15px;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  background: var(--background);
  box-shadow: var(--shadow-button);
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s;

  :hover {
    border-color: var(--primary);
    color: var(--primary);
  }
`
