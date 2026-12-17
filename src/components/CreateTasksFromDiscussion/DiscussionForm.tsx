import styled from "@emotion/styled"
import type {
	CreateSourceDto,
	SourceAttachmentDto,
	SourceDto,
} from "src/api/model"
import SourceField, {
	type SourceFieldValidation,
} from "../CreateTasks/SourceField"
import TagField from "../TagField/TagField"
import FileUploadField from "./FileUploadField"

// ─── Types ──────────────────────────────────────────────────────────────────

export type DiscussionFormValues = Partial<
	Pick<CreateSourceDto, "name" | "date" | "tags" | "attachment">
>

interface DiscussionFormProps {
	workspaceId: number
	form: DiscussionFormValues
	onNameChange(name: string, discussion?: SourceDto | null): void
	onDateChange(date: Date | undefined): void
	onTagSelect(tag: string): void
	onTagRemove(tag: string): void
	onFileChange?(file: File | null): void
	existingAttachment?: SourceAttachmentDto | null
	linkable?: boolean
	linkedSource?: SourceDto | null
	fields?: SourceFieldValidation
	hideChevron?: boolean
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function getAttachmentFile(
	attachment: Blob | File | null | undefined,
): File | null | undefined {
	if (attachment instanceof File || attachment === null) {
		return attachment
	}

	return undefined
}

// ─── Component ──────────────────────────────────────────────────────────────

function DiscussionForm({
	workspaceId,
	form,
	onNameChange,
	onDateChange,
	onTagSelect,
	onTagRemove,
	onFileChange,
	existingAttachment,
	linkable = false,
	linkedSource = null,
	fields,
	hideChevron = false,
}: DiscussionFormProps) {
	const file = getAttachmentFile(form.attachment)

	return (
		<FormContainer>
			<SourceField
				workspaceId={workspaceId}
				source={form.name ?? ""}
				sourceDate={form.date ?? null}
				linkedSource={linkedSource}
				onSourceSelect={onNameChange}
				onDateSelect={onDateChange}
				label="שם הדיון"
				uniqueNames={!linkable}
				fields={fields}
				required
				placeholder="הזן את שם הדיון"
				lockedDateTooltip="לא ניתן לשנות תאריך של דיון קיים"
				hideChevron={hideChevron}
			/>

			<TagField
				workspaceId={workspaceId}
				tags={form.tags ?? []}
				lockedTags={[]}
				onTagSelect={onTagSelect}
				onTagRemove={onTagRemove}
				label="תגיות לדיון"
				size="default"
				caption=".תגיות אלו ישויכו לכלל ההנחיות מתוך דיון זה"
				placeholder="מאמץ/מבצע/תהליך (לדוג': 'שאגת הארי' , מעבר יחידה)"
				disabled={!!linkedSource}
				disabledTooltip="לא ניתן לשנות תגיות של דיון קיים"
			/>

			{onFileChange && (
				<FileUploadField
					file={file}
					existingAttachment={existingAttachment}
					onFileChange={onFileChange}
				/>
			)}
		</FormContainer>
	)
}

export default DiscussionForm

// ─── Styled ─────────────────────────────────────────────────────────────────

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: flex-end;
  flex: 1;
`
