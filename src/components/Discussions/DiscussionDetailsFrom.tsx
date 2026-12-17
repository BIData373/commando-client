import styled from "@emotion/styled"
import { useForm, useSelector } from "@tanstack/react-form"
import {
	getGetSourceQueryKey,
	getListPersonalTaskRowsQueryKey,
	getListSourcesQueryKey,
	getListTaskRowsQueryKey,
	useCreateSource,
	useUpdateSource,
} from "src/api"
import type { CreateSourceDto, SourceDto, TaskDto } from "src/api/model"
import { TEST_IDS } from "src/consts/test-ids"
import {
	CREATE_DISCUSSION_FAILED,
	createDiscussionMessage,
	UPDATE_DISCUSSION_FAILED,
	updateDiscussionMessage,
} from "src/functions/toast-messages"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { invalidateQueries, queryClient } from "src/query-client"
import DiscussionForm from "../CreateTasksFromDiscussion/DiscussionForm"
import { ModalContent } from "../shared/ModalContent"
import { PrimaryButton } from "../shared/PrimaryButton"
import { Dialog } from "../ui/dialog"

interface DiscussionDetailsFormProps {
	source?: SourceDto
	onClose(): void
	onCreated?(sourceId: number): void
}

export function DiscussionDetailsForm({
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
			onSuccess: () =>
				invalidateQueries([getListSourcesQueryKey({ workspaceId })]),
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
			onSuccess: (_data, { pathParams: { id } }) => {
				invalidateQueries([
					getGetSourceQueryKey({ id }),
					getListSourcesQueryKey({ workspaceId }),
					getListTaskRowsQueryKey({ workspaceId }),
					getListPersonalTaskRowsQueryKey(),
				])

				// Tasks embed their source and are keyed by task id alone, so the
				// ones belonging to this discussion are found by their cached data
				queryClient.invalidateQueries({
					predicate: ({ state: { data } }) =>
						(data as Partial<TaskDto> | undefined)?.source?.id === id,
				})
			},
			meta: {
				toast: {
					success: updateDiscussionMessage,
					error: UPDATE_DISCUSSION_FAILED,
				},
			},
		},
	})

	const defaultValues: CreateSourceDto = {
		name: source?.name ?? "",
		date: source?.date ?? null,
		tags: source?.tags.map((tag) => tag.name) ?? [],
		workspaceId,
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
					onClose()
					return
				}

				const created = await createSource({
					data: {
						workspaceId,
						name,
						date: value.date,
						tags: value.tags,
						draft: false,
					},
				})

				onCreated ? onCreated(created.id) : onClose()
			} catch (error) {
				// Toast comes from mutation meta; keep the modal open with the input.
				console.error("save discussion failed:", error)
			}
		},
	})

	const values = useSelector(form.store, (state) => state.values)
	const isDirty = useSelector(form.store, (state) => !state.isDefaultValue)
	const isSubmitting = useSelector(form.store, (state) => state.isSubmitting)

	const isIncomplete = !values.name.trim() || !values.date
	const isSubmitDisabled = isIncomplete || (isEdit && !isDirty)

	// ─── Handlers ─────────────────────────────────────────────────────────────

	function handleDateChange(date: Date | undefined) {
		if (date) form.setFieldValue("date", date)
	}

	function handleTagSelect(tag: string) {
		if (!values.tags?.includes(tag)) {
			form.setFieldValue("tags", [...(values.tags ?? []), tag])
		}
	}

	function handleTagRemove(tag: string) {
		form.setFieldValue("tags", values.tags?.filter((t) => t !== tag) ?? [])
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
						hideChevron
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
