import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { useRouter } from "@tanstack/react-router"
import { EllipsisVertical, Link, Trash2 } from "lucide-react"
import { PermissionType } from "src/api/model"
import { toast } from "src/components/Toast/toast-api"
import { TEST_IDS } from "src/consts/test-ids"
import { copyDiscussionLinkMessage } from "src/functions/toast-messages"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { DeleteDiscussionDialog } from "./DeleteDiscussionDialog"

interface DiscussionActionsMenuProps {
	sourceId: number
	hasDocuments: boolean
	onDeleted(): void
}

export function DiscussionActionsMenu({
	sourceId,
	hasDocuments,
	onDeleted,
}: DiscussionActionsMenuProps) {
	const {
		workspace: { permissionType, urlName },
	} = useWorkspace()
	const router = useRouter()
	const [isDeleteOpen, deleteHandlers] = useDisclosure(false)

	// The discussion's own URL, not the current one, which may include an open task panel
	async function handleCopyLink() {
		const { href } = router.buildLocation({
			to: "/workspace/$urlName/discussions/$discussionId",
			params: { urlName, discussionId: String(sourceId) },
		})
		await navigator.clipboard.writeText(
			new URL(href, window.location.origin).href,
		)
		toast.success(copyDiscussionLinkMessage)
	}

	return (
		permissionType === PermissionType.MANAGER && (
			<>
				<DropdownMenu dir="rtl">
					<DropdownMenuTrigger asChild>
						<TriggerButton
							data-testid={TEST_IDS.discussion.actionsMenu}
							aria-label="פעולות דיון"
						>
							<EllipsisVertical size={20} />
						</TriggerButton>
					</DropdownMenuTrigger>
					<MenuContent align="end">
						<MenuItem
							data-testid={TEST_IDS.discussion.copyLink}
							onSelect={handleCopyLink}
						>
							<Link size={16} />
							העתקת קישור לדיון
						</MenuItem>
						<DropdownMenuSeparator />
						<DestructiveMenuItem
							data-testid={TEST_IDS.discussion.deleteItem}
							onSelect={deleteHandlers.open}
						>
							<Trash2 size={16} />
							מחיקת דיון
						</DestructiveMenuItem>
					</MenuContent>
				</DropdownMenu>

				{isDeleteOpen && (
					<DeleteDiscussionDialog
						sourceId={sourceId}
						hasDocuments={hasDocuments}
						onClose={deleteHandlers.close}
						onDeleted={onDeleted}
					/>
				)}
			</>
		)
	)
}

// ─── Styled ─────────────────────────────────────────────────────────────────

const TriggerButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-color-2);
  cursor: pointer;

  &:hover {
    background: var(--link-bg-hover);
  }
`

const MenuContent = styled(DropdownMenuContent)`
  min-width: 157px;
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
