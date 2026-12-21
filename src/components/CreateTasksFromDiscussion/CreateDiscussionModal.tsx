import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { useForm } from "@tanstack/react-form"
import { useNavigate } from "@tanstack/react-router"
import { useSelector } from "@tanstack/react-store"
import { pick } from "lodash"
import { Check, Paperclip, Sparkles } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "src/components/Toast/toast-api"
import { TEST_IDS } from "src/consts/test-ids"
import { LEAVE_WITHOUT_SAVING } from "src/functions/discussion-page-utils"
import { count, createTaskMessage } from "src/functions/toast-messages"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { AI_ENABLED } from "src/utils/env-utils"
import {
	type CreateSourceDto,
	DeadlineType,
	type SourceDto,
	TaskCreationType,
} from "../../api/model"
import {
	getGetSourceQueryKey,
	getListSourcesQueryKey,
	useCreateSource,
	useExtractSource,
	useGetSource,
	useUpdateSource,
} from "../../api/source/source"
import { useCreateSourceAttachment } from "../../api/source-attachment/source-attachment"
import {
	getListPersonalTaskRowsQueryKey,
	getListTaskRowsQueryKey,
	useDeleteTask,
} from "../../api/task/task"
import { formatDate } from "../../functions/date-utils"
import { findExtractionAttachment } from "../../hooks/useDiscussionTaskExtraction"
import { useSaveTasks } from "../../hooks/useSaveTasks"
import { getDraftTaskIds, useSourceDrafts } from "../../hooks/useSourceDrafts"
import { invalidateQueries } from "../../query-client"
import { ConfirmPopover } from "../shared/ConfirmPopover"
import { ModalContent } from "../shared/ModalContent"
import { Dialog } from "../ui/dialog"
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "../ui/tooltip"
import CreateTasksTable from "./CreateTasksTable"
import DiscussionForm from "./DiscussionForm"
import type { NewTaskRow } from "./TasksColumns"
import { TasksTableBackButton } from "./TasksTableFooter"

// ─── Types ──────────────────────────────────────────────────────────────────

enum Steps {
	Discussion = 1,
	Tasks = 2,
}

interface CreateDiscussionModalProps {
	onClose: () => void
	sourceId?: number
}

interface DiscussionSubmitMeta {
	aiExtraction: boolean
}

// ─── Component ──────────────────────────────────────────────────────────────

function CreateDiscussionModal({
	onClose,
	sourceId,
}: CreateDiscussionModalProps) {
	const navigate = useNavigate()
	const { mutateAsync: createSource, isPending: isCreateSource } =
		useCreateSource({
			mutation: {
				meta: { toast: { error: true } },
				onSuccess: () => {
					invalidateQueries([
						getListTaskRowsQueryKey({ workspaceId }),
						getListPersonalTaskRowsQueryKey(),
						getListSourcesQueryKey({ workspaceId }),
					])
				},
			},
		})
	const { mutateAsync: updateSource, isPending: isUpdateSource } =
		useUpdateSource({
			mutation: {
				meta: { toast: { error: true } },
				onSuccess: () => {
					invalidateQueries([
						getListSourcesQueryKey({ workspaceId }),
						getListTaskRowsQueryKey({ workspaceId }),
						getListPersonalTaskRowsQueryKey(),
					])
				},
			},
		})
	const { mutateAsync: extractSource, isPending: isExtractingSource } =
		useExtractSource({
			mutation: { meta: { toast: { error: true } } },
		})
	const { mutateAsync: createSourceAttachment } = useCreateSourceAttachment({
		mutation: { meta: { toast: { error: true } } },
	})
	const { mutate: deleteTask } = useDeleteTask({
		mutation: { meta: { toast: { error: true } } },
	})
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()
	const savedRef = useRef(false)
	const { saveTasks, isPending: isCreateTasks } = useSaveTasks(
		workspaceId,
		() => {
			savedRef.current = true
		},
	)
	const { publishDrafts, discardDrafts } = useSourceDrafts(workspaceId)

	// The discussion an AI extraction made drafts in, until they are published or discarded
	const draftSourceIdRef = useRef<number | undefined>(undefined)
	// Left while the upload or extraction was still in flight: discard what it makes afterwards
	const isLeftRef = useRef(false)
	const leaveIntentRef = useRef<"back" | "close">("close")
	const [hasExtraction, setHasExtraction] = useState(false)
	const [tableKey, setTableKey] = useState(0)
	const [filledCount, setFilledCount] = useState(0)
	const [isLeaveConfirmOpen, leaveConfirmHandlers] = useDisclosure(false)

	const [step, setStep] = useState<Steps>(
		sourceId ? Steps.Tasks : Steps.Discussion,
	)
	const [linkedSource, setLinkedSource] = useState<SourceDto | null>(null)

	const defaultValues: CreateSourceDto = {
		workspaceId,
		name: "",
		date: null,
		tags: [],
		attachment: sourceId ? undefined : null,
	}

	const form = useForm({
		defaultValues,
		onSubmitMeta: { aiExtraction: false } as DiscussionSubmitMeta,
		onSubmit: async ({ meta }) => {
			await createAndAdvance(meta.aiExtraction)
		},
	})

	const { values, isSubmitting } = useSelector(form.store, (state) =>
		pick(state, ["values", "isSubmitting"]),
	)

	const existingSourceId = sourceId ?? linkedSource?.id

	const { data: source } = useGetSource(
		{ id: existingSourceId ?? -1 },
		undefined,
		{ query: { enabled: existingSourceId !== undefined } },
	)

	useEffect(() => {
		if (!source) return
		form.setFieldValue("name", source.name)
		form.setFieldValue("date", source.date)
		form.setFieldValue(
			"tags",
			source.tags.map((tag) => tag.name),
		)
	}, [source?.id])

	const isCurrentStepTasks = step === Steps.Tasks
	const isDiscussionIncomplete = !values.name.trim() || !values.date
	const hasAttachment =
		values.attachment === undefined
			? !!source?.attachments.length
			: !!values.attachment
	// TODO(multi-attachments): only checks the first attachment
	const alreadyExtracted =
		!(values.attachment instanceof File) &&
		source?.attachments[0]?.extractionStatus != null
	const isContinueDisabled = isDiscussionIncomplete || isSubmitting
	const isAiExtractDisabled =
		isContinueDisabled || !hasAttachment || alreadyExtracted

	// ─── Handlers ─────────────────────────────────────────────────────────────

	function handleNameChange(name: string, discussion?: SourceDto | null) {
		form.setFieldValue("name", name)
		if (discussion) {
			form.setFieldValue("date", discussion.date)
			form.setFieldValue(
				"tags",
				discussion.tags.map((tag) => tag.name),
			)
		} else if (linkedSource) {
			form.setFieldValue("date", null)
			form.setFieldValue("tags", [])
		}
		setLinkedSource(discussion ?? null)
	}

	function handleDateChange(date: Date | undefined) {
		if (date) {
			form.setFieldValue("date", date)
		}
	}

	function handleTagSelect(tag: string) {
		const current = values.tags ?? []
		if (!current.includes(tag)) {
			form.setFieldValue("tags", [...current, tag])
		}
	}

	function handleTagRemove(tag: string) {
		form.setFieldValue(
			"tags",
			(values.tags ?? []).filter((t) => t !== tag),
		)
	}

	function handleFileChange(file: File | null) {
		form.setFieldValue("attachment", file)
	}

	async function discardExtraction() {
		const draftSourceId = draftSourceIdRef.current

		draftSourceIdRef.current = undefined
		setHasExtraction(false)
		setTableKey((key) => key + 1)

		if (draftSourceId !== undefined) {
			await discardDrafts(draftSourceId)
		}
	}

	// Left without saving: the extracted tasks are never kept
	async function leave() {
		isLeftRef.current = true
		await discardExtraction()
		onClose()
	}

	function confirmLeave() {
		leaveConfirmHandlers.close()

		if (leaveIntentRef.current === "back") {
			handleBack()
		} else {
			leave()
		}
	}

	// Nothing to lose with an empty table, so no question is asked
	function handleLeave() {
		leaveIntentRef.current = "close"

		if (filledCount === 0) {
			leave()
			return
		}

		leaveConfirmHandlers.open()
	}

	function handleOpenChange(open: boolean) {
		if (!open) handleLeave()
	}

	// Left for good when the modal unmounts, such as on navigating away
	// biome-ignore lint/correctness/useExhaustiveDependencies: reads the latest refs on unmount only
	useEffect(
		() => () => {
			if (draftSourceIdRef.current !== undefined) {
				discardExtraction()
			}
		},
		[],
	)

	function handleContinue() {
		form.handleSubmit({ aiExtraction: false })
	}

	function handleAiExtract() {
		form.handleSubmit({ aiExtraction: true })
	}

	async function handleBack() {
		// The extraction belongs to the tasks step: going back drops it
		await discardExtraction()
		setStep(Steps.Discussion)
	}

	function handleBackClick() {
		leaveIntentRef.current = "back"

		if (filledCount === 0) {
			handleBack()
			return
		}

		leaveConfirmHandlers.open()
	}

	async function createAndAdvance(aiExtraction: boolean) {
		if (!aiExtraction && existingSourceId === undefined) {
			setStep(Steps.Tasks)
			return
		}

		try {
			const id =
				existingSourceId !== undefined
					? await updateExistingSource(existingSourceId, aiExtraction)
					: (await createSource({ data: { ...values, aiExtraction } })).id

			if (aiExtraction) {
				draftSourceIdRef.current = id
			}

			if (isLeftRef.current) {
				await discardExtraction()
				return
			}

			setHasExtraction(aiExtraction)
			navigate({ to: ".", search: (prev) => ({ ...prev, sourceId: id }) })
			setStep(Steps.Tasks)
		} catch (error) {
			console.error("createSource failed:", error)
		}
	}

	async function updateExistingSource(id: number, aiExtraction: boolean) {
		const { name, date, tags, attachment } = values
		await updateSource({ pathParams: { id }, data: { name, date, tags } })

		const extractionAttachment =
			attachment instanceof File
				? await createSourceAttachment({
						data: { sourceId: id, attachment, visibleToAssignees: true },
					})
				: source?.attachments[0]

		if (aiExtraction && extractionAttachment) {
			draftSourceIdRef.current = id
			await extractSource({
				pathParams: { id, attachmentId: extractionAttachment.id },
			})
		}

		invalidateQueries([
			getGetSourceQueryKey({ id }),
			getListSourcesQueryKey({ workspaceId }),
		])

		return id
	}

	function resolveCreationType(
		taskId: number | undefined,
		touched: boolean | undefined,
	): TaskCreationType {
		if (taskId === undefined) return TaskCreationType.HUMAN
		return touched ? TaskCreationType.AI_HUMAN : TaskCreationType.AI
	}

	async function handleSave(taskRows: NewTaskRow[]) {
		if (existingSourceId === undefined) {
			await createSource({
				data: {
					...values,
					tasks: taskRows.map(
						({
							title,
							deadlineType,
							dueDate,
							notes,
							flagged,
							tags,
							assigneeIds,
							assigneeDetails,
						}) => ({
							title: title.trim(),
							deadlineType: deadlineType ?? DeadlineType.ROLLING,
							dueDate: dueDate ?? null,
							notes: notes || undefined,
							flagged,
							tags,
							assignees: assigneeIds.map((assigneeId) => ({
								id: assigneeId,
								description: assigneeDetails[assigneeId] || undefined,
							})),
						}),
					),
				},
			})

			toast.success(count(createTaskMessage, taskRows.length))

			onClose()
		} else {
			const inputs = taskRows.map(
				({
					id,
					rowKey,
					assigneeIds,
					assigneeDetails,
					touched,
					taskId,
					...rest
				}) => ({
					...rest,
					taskId,
					workspaceId,
					sourceId: existingSourceId,
					groupKey: String(id),
					creationType: resolveCreationType(taskId, touched),
					assignees: assigneeIds.map((assigneeId) => ({
						id: assigneeId,
						description: assigneeDetails[assigneeId] || undefined,
					})),
				}),
			)

			savedRef.current = false
			await saveTasks(inputs)

			if (!savedRef.current) {
				return
			}

			// Only the drafts still in the table are published; the rest of them are deleted
			if (draftSourceIdRef.current !== undefined) {
				const draftTaskIds = getDraftTaskIds(taskRows)

				if (draftTaskIds.length > 0) {
					if (!(await publishDrafts(existingSourceId, draftTaskIds))) {
						return
					}
					draftSourceIdRef.current = undefined
				} else {
					await discardExtraction()
				}
			}

			invalidateQueries([getGetSourceQueryKey({ id: existingSourceId })])
			onClose()
		}
	}

	function handleDeleteRow(row: NewTaskRow) {
		if (row.taskId === undefined) return
		deleteTask({ pathParams: { id: row.taskId } })
	}

	function validateName({ value }: { value: string }) {
		return !value.trim() ? "יש להזין שם דיון" : undefined
	}

	function validateDate({ value }: { value: Date | null | undefined }) {
		return !value ? "יש לבחור תאריך" : undefined
	}

	const extractionAttachment =
		hasExtraction && source ? findExtractionAttachment(source) : undefined
	const extractionTarget =
		existingSourceId !== undefined && extractionAttachment
			? { sourceId: existingSourceId, attachmentId: extractionAttachment.id }
			: undefined

	const isTasksStepLoading =
		isCreateTasks || isCreateSource || isUpdateSource || isExtractingSource

	// ─── Render ───────────────────────────────────────────────────────────────

	return (
		<Dialog open onOpenChange={handleOpenChange}>
			<ModalCard
				data-testid={TEST_IDS.discussion.modal}
				data-step={step}
				$step={step}
				closable={false}
			>
				<ModalBody>
					<HeaderSection>
						<ModalTitle>יצירת הנחיות מתוך דיון</ModalTitle>

						<StepsRow>
							<StepItem>
								<StepLabel $active>פרטי הדיון</StepLabel>
								{isCurrentStepTasks ? (
									<StepCircleCompleted>
										<Check size={12} />
									</StepCircleCompleted>
								) : (
									<StepCircleActive>1</StepCircleActive>
								)}
							</StepItem>

							<StepTail $completed={isCurrentStepTasks} />

							<StepItem>
								<StepLabel $active={isCurrentStepTasks}>יצירת הנחיות</StepLabel>
								<StepCircle $active={isCurrentStepTasks}>2</StepCircle>
							</StepItem>
						</StepsRow>

						{isCurrentStepTasks && (
							<DiscussionInfoRow>
								<DiscussionInfoText>
									<DiscussionDate>
										{values.date ? formatDate(values.date) : ""}
									</DiscussionDate>
									<DiscussionName>{values.name}</DiscussionName>
								</DiscussionInfoText>
								{values.attachment && <Paperclip size={20} />}
							</DiscussionInfoRow>
						)}
					</HeaderSection>

					<StepPane $active={!isCurrentStepTasks}>
						<form.Field name="name" validators={{ onSubmit: validateName }}>
							{(nameField) => (
								<form.Field name="date" validators={{ onSubmit: validateDate }}>
									{(dateField) => (
										<DiscussionForm
											workspaceId={workspaceId}
											form={values}
											onNameChange={handleNameChange}
											onDateChange={handleDateChange}
											onTagSelect={handleTagSelect}
											onTagRemove={handleTagRemove}
											onFileChange={handleFileChange}
											linkable
											linkedSource={linkedSource}
											// TODO(multi-attachments): the form shows only the first attachment
											existingAttachment={source?.attachments[0]}
											fields={{ name: nameField, date: dateField }}
										/>
									)}
								</form.Field>
							)}
						</form.Field>

						<ModalFooter>
							<ContinueButton
								data-testid={TEST_IDS.discussion.continue}
								onClick={handleContinue}
								disabled={isContinueDisabled}
							>
								המשך
							</ContinueButton>

							{AI_ENABLED && (
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<AiExtractButton
												data-testid={TEST_IDS.discussion.aiExtract}
												onClick={handleAiExtract}
												disabled={isAiExtractDisabled}
											>
												חילוץ הנחיות אוטומטי
												<Sparkles size={16} />
											</AiExtractButton>
										</TooltipTrigger>

										<TooltipContent>
											{alreadyExtracted
												? "המסמך הזה כבר חולץ"
												: "בהעלאת מסמך סיכום, ניתן לחלץ הנחיות באמצעות AI. מומלץ להשתמש במסמך WORD, ניתן גם בPDF."}
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							)}
						</ModalFooter>
					</StepPane>

					<StepPane $active={isCurrentStepTasks}>
						<CreateTasksTable
							// Remounts to drop the rows of a discarded extraction
							key={tableKey}
							onSave={handleSave}
							onDeleteRow={handleDeleteRow}
							onFilledCountChange={setFilledCount}
							backButton={
								<ConfirmPopover
									testId={TEST_IDS.discussionPage.leaveConfirm}
									trigger={
										<TasksTableBackButton
											data-testid={TEST_IDS.discussion.back}
											onClick={handleBackClick}
										>
											חזור
										</TasksTableBackButton>
									}
									open={isLeaveConfirmOpen}
									onOpenChange={leaveConfirmHandlers.set}
									onConfirm={confirmLeave}
									openManually
									title={LEAVE_WITHOUT_SAVING.title}
									description={LEAVE_WITHOUT_SAVING.text}
									confirmLabel={LEAVE_WITHOUT_SAVING.confirm}
									cancelLabel={LEAVE_WITHOUT_SAVING.cancel}
									side="top"
									align="end"
								/>
							}
							isLoading={isTasksStepLoading}
							extraction={extractionTarget}
							sourceTags={values.tags ?? []}
						/>
					</StepPane>
				</ModalBody>
			</ModalCard>
		</Dialog>
	)
}

export default CreateDiscussionModal

// ─── Modal Shell ────────────────────────────────────────────────────────────

const ModalCard = styled(ModalContent)<{ $step: Steps }>`
  width: 100%;
  max-width: ${({ $step }) =>
		$step === Steps.Discussion ? "753px" : "min(1585px, 95vw)"};
  transition: max-width 300ms ease;
  height: min(796px, calc(100vh - 48px));
  overflow: hidden;
  border-color: var(--card-border);
  box-shadow: var(--card-shadow);
`

const ModalBody = styled.div`
  direction: ltr;
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 0;
  flex: 1;
  padding-inline: 48px;
  padding-block-end: 36px;
`

const StepPane = styled.div<{ $active: boolean }>`
  display: ${({ $active }) => ($active ? "contents" : "none")};
`

const HeaderSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
`

const ModalTitle = styled.h1`
  font-weight: 500;
  font-size: var(--fs-heading-h1);
  line-height: 50px;
  color: var(--foreground);
  margin: 0;
  text-align: end;
`

// ─── Discussion Info (Step 2 header) ────────────────────────────────────────

const DiscussionInfoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
  color: var(--text-color-2);
`

const DiscussionInfoText = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  white-space: nowrap;
`

const DiscussionName = styled.span`
  font-size: var(--fs-xl);
  font-weight: 400;
  line-height: 28px;
  color: var(--foreground);
`

const DiscussionDate = styled.span`
  font-size: var(--fs-base);
  font-weight: 400;
  line-height: 24px;
  color: var(--foreground);
`

// ─── Footer ─────────────────────────────────────────────────────────────────

const ModalFooter = styled.div`
  direction: ltr;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
`

const ContinueButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 133px;
  height: 40px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(165deg, #6866ff 0%, #7604c8 100%);
  color: white;
  font-size: var(--fs-base);
  font-weight: 400;
  line-height: 24px;
  cursor: pointer;
  white-space: nowrap;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: var(--shadow-inset);
    pointer-events: none;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    opacity: 0.9;
  }
`

const AiExtractButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding-inline: 16px;
  border-radius: 8px;
  border: 1px solid #6866ff;
  background: transparent;
  color: #6866ff;
  font-size: var(--fs-base);
  font-weight: 400;
  line-height: 24px;
  cursor: pointer;
  white-space: nowrap;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    background: rgba(var(--purple-accent-rgb), 0.06);
  }
`

// ─── Steps Indicator ────────────────────────────────────────────────────────

const StepsRow = styled.div`
  direction: rtl;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 657px;
  height: 24px;
  align-self: flex-end;
`

const StepItem = styled.div`
  direction: ltr;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`

const stepCircleBase = `
  width: 24px;
  height: 24px;
  border-radius: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  flex-shrink: 0;
`

const StepCircleActive = styled.div`
  ${stepCircleBase}
  background: #6866ff;
  color: white;
`

const StepCircleCompleted = styled.div`
  ${stepCircleBase}
  background: #e2e2ff;
  color: #6866ff;
`

const StepCircle = styled.div<{ $active: boolean }>`
  ${stepCircleBase}
  background: ${({ $active }) => ($active ? "#6866ff" : "rgba(0, 0, 0, 0.06)")};
  color: ${({ $active }) => ($active ? "white" : "rgba(0, 0, 0, 0.45)")};
`

const StepLabel = styled.span<{ $active: boolean }>`
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: ${({ $active }) => ($active ? "var(--text-color-2)" : "rgba(0, 0, 0, 0.45)")};
  white-space: nowrap;
`

const StepTail = styled.div<{ $completed: boolean }>`
  flex: 1;
  height: 1px;
  border-block-start: 1px ${({ $completed }) => ($completed ? "solid #6866ff" : "dashed var(--card-border)")};
`
