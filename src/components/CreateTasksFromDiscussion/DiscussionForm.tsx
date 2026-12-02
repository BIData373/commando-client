import styled from "@emotion/styled"
import type { CreateSourceDto, UpdateSourceDto } from "src/api/model"
import SourceField, {
	type SourceFieldValidation,
} from "../CreateTasks/SourceField"
import TagField from "../TagField/TagField"
import FileUploadField from "./FileUploadField"

// ─── Types ──────────────────────────────────────────────────────────────────

interface DiscussionFormProps {
	workspaceId: number
	form: CreateSourceDto | UpdateSourceDto
	onNameChange(name: string): void
	onDateChange(date: Date | undefined): void
	onTagSelect(tag: string): void
	onTagRemove(tag: string): void
	onFileChange?(file: File | null): void
	existingAttachmentKey?: string | null
	existingAttachmentName?: string | null
	fields?: SourceFieldValidation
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
	existingAttachmentKey,
	existingAttachmentName,
	fields,
}: DiscussionFormProps) {
	const file = getAttachmentFile(form.attachment)

	return (
		<FormContainer>
			<SourceField
				workspaceId={workspaceId}
				source={form.name ?? ""}
				sourceDate={form.date ?? null}
				linkedSource={null}
				onSourceSelect={onNameChange}
				onDateSelect={onDateChange}
				label="שם הדיון"
				uniqueNames
				fields={fields}
				required
				placeholder="הזן את שם הדיון"
			/>

			<TagField
				workspaceId={workspaceId}
				tags={form.tags ?? []}
				lockedTags={[]}
				onTagSelect={onTagSelect}
				onTagRemove={onTagRemove}
				label="תגיות לדיון"
				size="large"
				caption=".תגיות אלו ישויכו לכלל ההנחיות מתוך דיון זה"
				placeholder="מאמץ/מבצע/תהליך (לדוג': 'שאגת הארי' , מעבר יחידה)"
			/>

			{onFileChange && (
				<FileUploadField
					file={file}
					existingAttachmentKey={existingAttachmentKey}
					existingAttachmentName={existingAttachmentName}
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
