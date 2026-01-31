import axios from "axios";
import { NextFunction, Request, Response } from "express";
import { config } from "../../config";
import { errorResponses } from "../../response";

export async function verifyTurnstile(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const accessToken = req.header("X-TURNSTILE");

    if (!accessToken) {
        return next(errorResponses.getError("E_MID_1"));
    }

    try {
        const response = await axios.post<{
            action: string;
            cdata: string;
            challenge_ts: string;
            "error-codes": string[];
            hostname: string;
            metadata: { interactive: true };
            success: boolean;
        }>("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            response: accessToken,
            secret: config.cloudflareToken,
        });

        if (!response.data.success) {
            return next(errorResponses.getError("E_MID_1"));
        }

        if (!config.hostname.includes(response.data.hostname)) {
            return next(errorResponses.getError("E_MID_1"));
        }

        return next();
    } catch {
        next(errorResponses.getError("E_MID_1"));
    }
}
