// TEMPORARY MOCK — delete this file once the deployed server's file storage works.
// Enabled only by VITE_MOCK_DISCUSSION_DOCUMENTS=true. Uploads never reach the server:
// the files live in memory until the page is refreshed. Removal checklist: delete this
// file, the env flag in env-utils.ts and every `isMockDocument` / MOCK_DISCUSSION_DOCUMENTS branch.

import { useSyncExternalStore } from "react"
import type { SourceAttachmentDto, UserDto } from "../api/model"
import { downloadBlob } from "../functions/download-utils"
import { MOCK_DISCUSSION_DOCUMENTS } from "../utils/env-utils"

export { MOCK_DISCUSSION_DOCUMENTS }

const MOCK_UPLOAD_DURATION_MS = 2500
const MOCK_PROGRESS_TICK_MS = 100
const MOCK_SAVE_DELAY_MS = 600

const MOCK_USER: UserDto = { id: 0, upn: "mock", info: null }

interface MockDocument extends SourceAttachmentDto {
	file: File
}

let mockDocuments: MockDocument[] = []
// Mock ids are negative so they never clash with server ids
let nextMockId = -1
const listeners = new Set<() => void>()

function setMockDocuments(next: MockDocument[]) {
	mockDocuments = next
	listeners.forEach((listener) => {
		listener()
	})
}

function subscribe(listener: () => void) {
	listeners.add(listener)

	return () => {
		listeners.delete(listener)
	}
}

function getSnapshot() {
	return mockDocuments
}

export function useMockDocuments(sourceId: number): SourceAttachmentDto[] {
	const documents = useSyncExternalStore(subscribe, getSnapshot)

	return documents.filter((document) => document.sourceId === sourceId)
}

export function isMockDocument(id: number) {
	return id < 0
}

interface MockUploadParams {
	sourceId: number
	file: File
	visibleToAssignees: boolean
	onProgress: (percent: number | null) => void
	signal: AbortSignal
}

/** Fakes a progress bar, then a short "server is saving" spinner, then adds the file. */
export function mockUpload({
	sourceId,
	file,
	visibleToAssignees,
	onProgress,
	signal,
}: MockUploadParams): Promise<void> {
	return new Promise((resolve, reject) => {
		const startedAt = Date.now()

		const interval = setInterval(() => {
			const ratio = (Date.now() - startedAt) / MOCK_UPLOAD_DURATION_MS

			if (ratio < 1) {
				onProgress(Math.round(ratio * 100))
				return
			}

			clearInterval(interval)
			onProgress(null)
			setTimeout(finish, MOCK_SAVE_DELAY_MS)
		}, MOCK_PROGRESS_TICK_MS)

		function finish() {
			if (signal.aborted) {
				return
			}

			const now = new Date()
			setMockDocuments([
				...mockDocuments,
				{
					id: nextMockId--,
					name: file.name,
					sourceId,
					visibleToAssignees,
					extractionStatus: null,
					createdAt: now,
					updatedAt: now,
					createdBy: MOCK_USER,
					updatedBy: MOCK_USER,
					file,
				},
			])
			resolve()
		}

		signal.addEventListener("abort", () => {
			clearInterval(interval)
			reject(new DOMException("Aborted", "AbortError"))
		})
	})
}

export function mockMoveDocument(id: number) {
	setMockDocuments(
		mockDocuments.map((document) =>
			document.id === id
				? { ...document, visibleToAssignees: !document.visibleToAssignees }
				: document,
		),
	)
}

export function mockDeleteDocument(id: number) {
	setMockDocuments(mockDocuments.filter((document) => document.id !== id))
}

function findMockFile(id: number) {
	return mockDocuments.find((document) => document.id === id)?.file
}

export function mockDownloadDocument(id: number) {
	const file = findMockFile(id)

	if (file) {
		downloadBlob(file, file.name)
	}
}

/** The no-preview page runs in a new tab without this in-memory state, so the mock opens the file directly. */
export function mockOpenDocument(id: number) {
	const file = findMockFile(id)

	if (file) {
		window.open(URL.createObjectURL(file), "_blank", "noopener")
	}
}
