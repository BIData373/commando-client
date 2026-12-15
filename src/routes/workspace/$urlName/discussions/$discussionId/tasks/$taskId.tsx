import { createFileRoute, Outlet } from "@tanstack/react-router"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/tasks/$taskId",
)({
	component: () => <Outlet />,
})
