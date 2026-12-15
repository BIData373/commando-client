import { toast } from "src/components/Toast/toast-api"

export async function copyText(text: string, successMessage: string) {
	await navigator.clipboard.writeText(text)
	toast.success(successMessage)
}
