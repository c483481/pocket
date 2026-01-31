import { AsyncCheckFunction, SyncCheckFunction, ValidationError } from "fastest-validator";

export function validate(fn: SyncCheckFunction | AsyncCheckFunction, data: unknown): Record<string, string> | null {
    const err = fn(data);
    if (err instanceof Promise) {
        return {
            _error: "Async validation is not supported",
        };
    }

    if (err !== true) {
        console.log(err);
        const errors = {} as Record<string, string>;

        err.forEach((e: ValidationError) => {
            if (e.field && e.message) {
                errors[e.field as string] = e.message;
            }
        });

        return errors;
    }

    return null;
}

export function safeValidate(fn: AsyncCheckFunction | SyncCheckFunction, data: unknown): boolean {
    const err = fn(data);
    if (err !== true) {
        return false;
    }
    return true;
}
