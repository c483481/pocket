import { toastError, toastSuccess } from "@/utils/toast";

export function handleCopy(str: string): void {
    navigator.clipboard
        .writeText(str)
        .then(() => toastSuccess("Copied to clipboard", 400))
        .catch(() => toastError("Failed Copied to clipboard", 400));
}
