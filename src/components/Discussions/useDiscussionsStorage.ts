import { useLocalStorage } from "@mantine/hooks"
import { useCurrentUser } from "src/hooks/useCurrentUser"

// Remembers a value per user and workspace
// TODO: move to the user view API once it supports discussions
export function useDiscussionsStorage<T>(
	name: string,
	workspaceId: number,
	defaultValue: T,
) {
	const { upn } = useCurrentUser()

	const [value, setValue] = useLocalStorage<T>({
		key: `discussions-${name}:${upn}:${workspaceId}`,
		defaultValue,
		getInitialValueInEffect: false,
	})

	return [value, setValue] as const
}
