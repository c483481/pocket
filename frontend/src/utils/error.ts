import { toastError } from "./toast";

export function callError(error: Record<string, string>): void {
    Object.keys(error).map((item) => {
        toastError(`[${item}] ${error[item]}`);
    });
}
