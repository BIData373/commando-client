import styled from "@emotion/styled"
import TagFieldInput, { type TagFieldInputSize } from "./TagFieldInput"

// ─── Types ───────────────────────────────────────────────────────────────────

interface TagFieldProps {
	workspaceId: number
	tags: string[]
	lockedTags: string[]
	onTagSelect: (tag: string) => void
	onTagRemove: (tag: string) => void
	caption?: string
	label?: string
	size?: TagFieldInputSize
	placeholder?: string
	disabled?: boolean
	disabledTooltip?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

function TagField({
	workspaceId,
	tags,
	lockedTags,
	onTagSelect,
	onTagRemove,
	caption,
	label,
	size,
	placeholder,
	disabled,
	disabledTooltip,
}: TagFieldProps) {
	return (
		<FormItem>
			<FormLabelRow>
				<LabelText>{label ?? "תגיות"}</LabelText>
			</FormLabelRow>
			<TagFieldInput
				workspaceId={workspaceId}
				tags={tags}
				lockedTags={lockedTags}
				onTagSelect={onTagSelect}
				onTagRemove={onTagRemove}
				size={size}
				placeholder={placeholder}
				disabled={disabled}
				disabledTooltip={disabledTooltip}
			/>
			{caption && <CaptionText>{caption}</CaptionText>}
		</FormItem>
	)
}

export default TagField

// ─── Styled ─────────────────────────────────────────────────────────────────

const FormItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  width: 100%;
`

const FormLabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0px;
  padding-block-end: 8px;
  width: 100%;
`

const LabelText = styled.span`
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--text-color-2);
  white-space: nowrap;
`

const CaptionText = styled.p`
  width: 100%;
  margin: 0;
  padding-block-start: 2px;
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--text-color-400);
  text-align: end;
`
