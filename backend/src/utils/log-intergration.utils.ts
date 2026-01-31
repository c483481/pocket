import chalk from "chalk";
import { thirdPartyLogger } from "../logger";

export function log(
    ctx: string,
    method: string,
    message: string,
    status: "SUCCESS" | "FAILED",
    elapsedTime?: number,
    code?: string
): void {
    if (status === "SUCCESS") {
        thirdPartyLogger.info({
            ctx,
            method,
            message,
            status,
            elapsedTime,
            code,
        });
    } else {
        thirdPartyLogger.error({
            ctx,
            method,
            message,
            status,
            elapsedTime,
            code,
        });
    }
    console.log(
        `${chalk.green(ctx.toUpperCase())} [${chalk.green(method)}] ${chalk.cyan(message)} ${status === "SUCCESS" ? chalk.green(status) : chalk.red(status)} Elapsed time: ${chalk.magenta(elapsedTime)}ms  Code: ${chalk.magenta(code ?? "-")}`
    );
}
