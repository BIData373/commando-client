import { useGetSource } from "src/api/source/source"
import { DiscussionDetailsForm } from "./DiscussionDetailsFrom"

interface DiscussionDetailsModalProps {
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
	const { data: source } = useGetSource({ id: sourceId ?? -1 }, undefined, {
		query: { enabled: sourceId !== undefined },
	})

	if (sourceId !== undefined && !source) {
		return null
	}

	return (
		<DiscussionDetailsForm
			source={source}
			onClose={onClose}
			onCreated={onCreated}
		/>
	)
}
