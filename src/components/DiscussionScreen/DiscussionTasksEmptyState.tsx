import styled from "@emotion/styled"
import { Sparkles } from "lucide-react"
import { type ChangeEvent, useRef } from "react"
import emptyStateImage from "src/assets/empty-states/empty-state.svg"
import { TEST_IDS } from "src/consts/test-ids"
import {
	CREATE_TASKS_LABEL,
	EXTRACT_TASKS_LABEL,
	NO_DISCUSSION_TASKS,
	OR_LABEL,
} from "src/functions/discussion-screen-utils"
import { EXTRACTION_FILE_ACCEPT } from "src/functions/extraction-file-utils"
import { CreateButton } from "../shared/CreateButton"
import { GradientGhostButton } from "../shared/GradientGhostButton"

interface DiscussionTasksEmptyStateProps {
	canManage: boolean
	onCreate(): void
	onExtract(file: File): void
}

export function DiscussionTasksEmptyState({
	canManage,
	onCreate,
	onExtract,
}: DiscussionTasksEmptyStateProps) {
	const fileInputRef = useRef<HTMLInputElement>(null)

	function handleExtractClick() {
		fileInputRef.current?.click()
	}

	// Closing the file picker without a file changes nothing
	function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0]
		event.target.value = ""

		if (file) {
			onExtract(file)
		}
	}

	return (
		<Root data-testid={TEST_IDS.discussionScreen.emptyState}>
			<Image src={emptyStateImage} alt="" />
			<Title>{NO_DISCUSSION_TASKS}</Title>

			{canManage && (
				<Actions>
					<CreateButton
						data-testid={TEST_IDS.discussionScreen.createTasks}
						label={CREATE_TASKS_LABEL}
						onClick={onCreate}
					/>
					<OrLabel>{OR_LABEL}</OrLabel>
					<GradientGhostButton
						testId={TEST_IDS.discussionScreen.extractTasks}
						onClick={handleExtractClick}
					>
						<ExtractLabel>
							<Sparkles size={16} />
							{EXTRACT_TASKS_LABEL}
						</ExtractLabel>
					</GradientGhostButton>
					<HiddenInput
						ref={fileInputRef}
						type="file"
						accept={EXTRACTION_FILE_ACCEPT}
						data-testid={TEST_IDS.discussionScreen.extractFileInput}
						onChange={handleFileChange}
					/>
				</Actions>
			)}
		</Root>
	)
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding-block: 32px;
`

const Image = styled.img`
  width: 60px;
`

const Title = styled.span`
  font-size: var(--fs-base);
  font-weight: 500;
  color: var(--text-color-2);
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const OrLabel = styled.span`
  font-size: var(--fs-sm);
  color: var(--text-color);
`

const ExtractLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`

const HiddenInput = styled.input`
  display: none;
`
