import { AsyncCheckFunction, SyncCheckFunction } from "fastest-validator";
import { errorResponses } from "../../response";
import { config } from "../../config";

export function validate(fn: AsyncCheckFunction | SyncCheckFunction, data: unknown): void {
    const err = fn(data);
    if (err !== true) {
        if (!config.isProduction) {
            console.log(err);
        }
        throw errorResponses.badError(err);
    }
}

export function safeValidate(fn: AsyncCheckFunction | SyncCheckFunction, data: unknown): boolean {
    const err = fn(data);
    if (err !== true) {
        return false;
    }
    return true;
}
