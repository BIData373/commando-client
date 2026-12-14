import { useQuery } from "@tanstack/react-query"
import { axiosInstance } from "../axios"

// Kept out of the "/source…" keys on purpose: those are invalidated on every document change,
// while a stored file's size never changes
const ATTACHMENT_SIZE_KEY = "attachment-size"

async function fetchAttachmentSize(id: number, signal: AbortSignal) {
	// The server keeps no size, but the download sends Content-Length: HEAD reads it without the body
	const { headers } = await axiosInstance.head(
		`/source-attachment/${id}/file`,
		{
			signal,
		},
	)
	const size = Number(headers["content-length"])

	if (!Number.isFinite(size)) {
		throw new Error("The download has no Content-Length")
	}

	return size
}

/** The stored file's size in bytes: undefined while loading, null when it can't be read. */
export function useAttachmentSize(id: number) {
	const { data, isError } = useQuery({
		queryKey: [ATTACHMENT_SIZE_KEY, id],
		queryFn: ({ signal }) => fetchAttachmentSize(id, signal),
		staleTime: Number.POSITIVE_INFINITY,
		retry: 1,
	})

	return isError ? null : data
}
