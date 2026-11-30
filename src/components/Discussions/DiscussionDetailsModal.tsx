import styled from "@emotion/styled"
import { useForm } from "@tanstack/react-form"
import { useStore } from "@tanstack/react-store"
import type { SourceDto } from "src/api/model"
import {
	getGetSourceQueryKey,
	getListSourcesQueryKey,
	useCreateSource,
	useGetSource,
	useUpdateSource,
} from "src/api/source/source"
import { TEST_IDS } from "src/consts/test-ids"
import {
	CREATE_DISCUSSION_FAILED,
	createDiscussionMessage,
	UPDATE_DISCUSSION_FAILED,
	updateDiscussionMessage,
} from "src/functions/toast-messages"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries } from "src/query-client"
import DiscussionForm from "../CreateTasksFromDiscussion/DiscussionForm"
import { ModalContent } from "../shared/ModalContent"
import { PrimaryButton } from "../shared/PrimaryButton"
import { Dialog } from "../ui/dialog"

// ─── Types ──────────────────────────────────────────────────────────────────

interface DiscussionDetailsValues {
	name: string
	date: Date | null
	tags: string[]
}

interface DiscussionDetailsModalProps {
	/** Omit to create a new discussion. */
	sourceId?: number
	onClose(): void
	onCreated?(sourceId: number): void
}

// ─── Component ──────────────────────────────────────────────────────────────

/** Create or edit a discussion's details, without tasks or documents. */
export function DiscussionDetailsModal({
	sourceId,
	onClose,
	onCreated,
}: DiscussionDetailsModalProps) {
	const { data: source } = useGetSource(
		{ id: sourceId ?? -1 },
		{ query: { enabled: sourceId !== undefined } },
	)

	if (sourceId !== undefined && !source) return null

	return (
		<DiscussionDetailsForm
			source={source}
			onClose={onClose}
			onCreated={onCreated}
		/>
	)
}

interface DiscussionDetailsFormProps {
	source?: SourceDto
	onClose(): void
	onCreated?(sourceId: number): void
}

function DiscussionDetailsForm({
	source,
	onClose,
	onCreated,
}: DiscussionDetailsFormProps) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()
	const isEdit = !!source

	const { mutateAsync: createSource } = useCreateSource({
		mutation: {
			meta: {
				toast: {
					success: createDiscussionMessage,
					error: CREATE_DISCUSSION_FAILED,
				},
			},
		},
	})
	const { mutateAsync: updateSource } = useUpdateSource({
		mutation: {
			meta: {
				toast: {
					success: updateDiscussionMessage,
					error: UPDATE_DISCUSSION_FAILED,
				},
			},
		},
	})

	const defaultValues: DiscussionDetailsValues = {
		name: source?.name ?? "",
		date: source?.date ?? null,
		tags: source?.tags.map((tag) => tag.name) ?? [],
	}

	const form = useForm({
		defaultValues,
		onSubmit: async ({ value }) => {
			const name = value.name.trim()
			try {
				if (source) {
					await updateSource({
						pathParams: { id: source.id },
						data: { name, date: value.date, tags: value.tags },
					})
					invalidateQueries([
						getGetSourceQueryKey({ id: source.id }),
						getListSourcesQueryKey({ workspaceId }),
					])
				} else {
					const created = await createSource({
						data: {
							workspaceId,
							name,
							date: value.date,
							tags: value.tags,
							draft: false,
						},
					})
					invalidateQueries([getListSourcesQueryKey({ workspaceId })])
					onCreated?.(created.id)
				}
				onClose()
			} catch (error) {
				// Toast comes from mutation meta; keep the modal open with the input.
				console.error("save discussion failed:", error)
			}
		},
	})

	const values = useStore(form.store, (state) => state.values)
	const isDirty = useStore(form.store, (state) => !state.isDefaultValue)
	const isSubmitting = useStore(form.store, (state) => state.isSubmitting)

	const isIncomplete = !values.name.trim() || !values.date
	const isSubmitDisabled = isIncomplete || (isEdit && !isDirty)

	// ─── Handlers ─────────────────────────────────────────────────────────────

	function handleDateChange(date: Date | undefined) {
		if (date) form.setFieldValue("date", date)
	}

	function handleTagSelect(tag: string) {
		if (!values.tags.includes(tag)) {
			form.setFieldValue("tags", [...values.tags, tag])
		}
	}

	function handleTagRemove(tag: string) {
		form.setFieldValue(
			"tags",
			values.tags.filter((t) => t !== tag),
		)
	}

	function handleOpenChange(open: boolean) {
		if (!open) onClose()
	}

	function handleNameChange(name: string) {
		form.setFieldValue("name", name)
	}

	// ─── Render ───────────────────────────────────────────────────────────────

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<ModalCard
				data-testid={TEST_IDS.discussion.detailsModal}
				closable={!isDirty}
			>
				<ModalBody>
					<ModalTitle>{isEdit ? "עריכת פרטי דיון" : "יצירת דיון"}</ModalTitle>

					<DiscussionForm
						workspaceId={workspaceId}
						form={values}
						onNameChange={handleNameChange}
						onDateChange={handleDateChange}
						onTagSelect={handleTagSelect}
						onTagRemove={handleTagRemove}
					/>

					<Footer>
						<PrimaryButton
							data-testid={TEST_IDS.discussion.detailsSubmit}
							title={isEdit ? "שמור שינויים" : "יצירת דיון"}
							width={133}
							disabled={isSubmitDisabled}
							loading={isSubmitting}
							onClick={() => form.handleSubmit()}
						/>
						<CancelButton data-testid={TEST_IDS.form.cancel} onClick={onClose}>
							ביטול
						</CancelButton>
					</Footer>
				</ModalBody>
			</ModalCard>
		</Dialog>
	)
}

// ─── Styled ─────────────────────────────────────────────────────────────────

const ModalCard = styled(ModalContent)`
  width: 100%;
  max-width: 753px;
  border-color: var(--card-border);
  box-shadow: var(--card-shadow);
`

const ModalBody = styled.div`
  direction: ltr;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-inline: 48px;
  padding-block-end: 36px;
`

const ModalTitle = styled.h1`
  font-weight: 500;
  font-size: var(--fs-heading-h1);
  line-height: 50px;
  color: var(--foreground);
  margin: 0;
  text-align: end;
`

const Footer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const CancelButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding-inline: 24px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--background);
  color: var(--sea-ink);
  font-size: var(--fs-base);
  line-height: 24px;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: var(--link-bg-hover);
  }
`
