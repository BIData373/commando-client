import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import {
	ArrowLeftRight,
	Download,
	EllipsisVertical,
	Trash2,
} from "lucide-react"
import type { SourceAttachmentDto } from "../../api/model"
import { TEST_IDS } from "../../consts/test-ids"
import {
	DELETE_DOCUMENT_DIALOG,
	DELETE_DOCUMENT_LABEL,
	DOCUMENT_ACTIONS_LABEL,
	DOCUMENT_GROUP_COPY,
	DOWNLOAD_LABEL,
	getGroupKey,
} from "../../functions/discussion-document-copy"
import { useDiscussionDocumentsStore } from "../../store/discussion-documents-store"
import { ConfirmDeleteDialog } from "../shared/ConfirmDeleteDialog"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { DocumentIconButton } from "./DocumentIconButton"

interface DocumentActionsMenuProps {
	document: SourceAttachmentDto
	onDownload(): void
}

export function DocumentActionsMenu({
	document,
	onDownload,
}: DocumentActionsMenuProps) {
	const [isDeleteOpen, deleteHandlers] = useDisclosure(false)
	const moveDocument = useDiscussionDocumentsStore(
		(state) => state.moveDocument,
	)
	const deleteDocumentWithUndo = useDiscussionDocumentsStore(
		(state) => state.deleteDocumentWithUndo,
	)
	const { moveLabel } =
		DOCUMENT_GROUP_COPY[getGroupKey(document.visibleToAssignees)]

	function handleMove() {
		moveDocument(document)
	}

	// Closes first: the deletion itself runs later, behind the undo toast
	function handleDelete() {
		deleteHandlers.close()
		deleteDocumentWithUndo(document)
	}

	return (
		<>
			<DropdownMenu dir="rtl">
				<DropdownMenuTrigger asChild>
					<DocumentIconButton
						data-testid={TEST_IDS.discussionDocuments.menuTrigger}
						data-entity-id={document.id}
						aria-label={DOCUMENT_ACTIONS_LABEL}
					>
						<EllipsisVertical size={16} />
					</DocumentIconButton>
				</DropdownMenuTrigger>
				<MenuContent align="end">
					<MenuItem
						data-testid={TEST_IDS.discussionDocuments.menuMove}
						onSelect={handleMove}
					>
						<ArrowLeftRight size={16} />
						{moveLabel}
					</MenuItem>
					<MenuItem
						data-testid={TEST_IDS.discussionDocuments.menuDownload}
						onSelect={onDownload}
					>
						<Download size={16} />
						{DOWNLOAD_LABEL}
					</MenuItem>
					<DropdownMenuSeparator />
					<DestructiveMenuItem
						data-testid={TEST_IDS.discussionDocuments.menuDelete}
						onSelect={deleteHandlers.open}
					>
						<Trash2 size={16} />
						{DELETE_DOCUMENT_LABEL}
					</DestructiveMenuItem>
				</MenuContent>
			</DropdownMenu>

			{isDeleteOpen && (
				<ConfirmDeleteDialog
					title={DELETE_DOCUMENT_DIALOG.title}
					text={DELETE_DOCUMENT_DIALOG.text}
					confirmLabel={DELETE_DOCUMENT_DIALOG.confirm}
					cancelLabel={DELETE_DOCUMENT_DIALOG.cancel}
					testIds={{
						dialog: TEST_IDS.discussionDocuments.deleteDialog,
						confirm: TEST_IDS.discussionDocuments.deleteConfirm,
						cancel: TEST_IDS.discussionDocuments.deleteCancel,
					}}
					onConfirm={handleDelete}
					onClose={deleteHandlers.close}
				/>
			)}
		</>
	)
}

const MenuContent = styled(DropdownMenuContent)`
  min-width: 200px;
  padding: 4px;
  border-radius: 8px;
`

const MenuItem = styled(DropdownMenuItem)`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding-inline: 12px;
  padding-block: 5px;
  border-radius: 4px;
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
  cursor: pointer;
`

const DestructiveMenuItem = styled(MenuItem)`
  color: var(--Components-Form-Component-labelRequiredMarkColor);

  &[data-highlighted],
  &:hover {
    color: var(--Components-Form-Component-labelRequiredMarkColor);
  }
`
