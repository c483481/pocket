import chalk from "chalk";
import { NextFunction, Request, RequestHandler, Response } from "express";
import { BaseError } from "sequelize";
import { appLogger, errorLogger } from "../logger";
import { UserSession } from "../module/dto.module";
import { DEFAULT_INTERNAL_ERROR } from "./message.handler";
import { ErrorResponse } from "./responses.handler";

export interface AppManifest {
    appName: string;
    appVersion: string;
}

declare global {
    namespace Express {
        interface Request {
            defaultIP?: string;
            userSession?: UserSession;
        }
    }
}

export function getIp(req: Request): string {
    const ip =
        req.headers["cf-connecting-ip"] ||
        req.headers["x-real-ip"] ||
        req.headers["x-forwarded-for"] ||
        req.socket.remoteAddress ||
        "";
    if (typeof ip === "string") {
        return ip;
    }
    return ip[0];
}

export function WrapAppHandler(handler: (req: Request) => Promise<unknown> | unknown): RequestHandler {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await handler(req);
            res.status(200).json({
                success: true,
                message: "OK",
                data: result,
            });
            return;
        } catch (error) {
            next(error);
        }
    };
}

export function handleNotFound(req: Request, res: Response): void {
    if (!res.headersSent) {
        res.status(404).json({
            success: false,
            code: "Not Found",
            message: `Not Found path ${req.originalUrl}`,
        });
        return;
    }
}

export const getStatusColor = (statusCode: number): chalk.Chalk => {
    if (statusCode >= 500) return chalk.red;
    if (statusCode >= 400) return chalk.yellow;
    if (statusCode >= 300) return chalk.cyan;
    return chalk.blue;
};

export function handleRequest(req: Request, res: Response, next: NextFunction): void {
    const start = performance.now();
    const { method, originalUrl } = req;
    req.defaultIP = getIp(req);

    res.on("finish", () => {
        const { statusCode } = res;
        const end = performance.now();
        const duration = Math.round(end - start);
        if (originalUrl === "/") return;
        appLogger.info({
            method,
            url: originalUrl,
            ip: req.defaultIP,
            statusCode,
            duration: `${duration} ms`,
            pid: process.pid,
        });
        console.log(
            `${chalk.blue(process.pid)}: ${chalk.green(method)} ${chalk.cyan(originalUrl)} ${chalk.yellow(req.defaultIP)} ${getStatusColor(statusCode)(statusCode)} ${`${chalk.magenta(duration)} ms`}`
        );
    });
    next();
}

export function handleError(err: Error, _req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof ErrorResponse) {
        const response = err.getError();
        res.status(response.status).json({
            success: response.success,
            code: response.code,
            message: response.message,
            data: response.data,
        });
        return;
    }

    errorLogger.error(err.message);
    console.log(err);

    if (err instanceof BaseError) {
        const response = handleErrorSequelize(err);
        res.status(response.status).json({
            success: response.success,
            code: "E_SEQUELIZE",
            message: response.message,
        });
        return;
    }

    res.status(DEFAULT_INTERNAL_ERROR.status).json({
        success: DEFAULT_INTERNAL_ERROR.success,
        code: DEFAULT_INTERNAL_ERROR.code,
        message: DEFAULT_INTERNAL_ERROR.message,
    });
    return;
}

function handleErrorSequelize(err: BaseError) {
    switch (err.name) {
        case "SequelizeConnectionRefusedError":
            return {
                status: 503,
                message: "Database Connection Error",
                success: false,
            };
        case "SequelizeUniqueConstraintError":
            return {
                status: 400,
                message: "duplicated resource",
                success: false,
            };
        case "SequelizeForeignKeyConstraintError":
            return {
                status: 409,
                message: "this resource still have FK constrains to other resource.",
                success: false,
            };
        case "SequelizeValidationError":
            return {
                status: 400,
                message: "Validation Error",
                success: false,
            };
        default:
            return {
                status: 400,
                message: "Bad Request",
                success: false,
            };
    }
}

const formatUptime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return `${days}d ${hours}h ${minutes}m ${remainingSeconds}s`;
};

export function handleApiStatus(manifest: AppManifest): RequestHandler {
    const start = Date.now();
    return (_req: Request, res: Response): void => {
        res.status(200).json({
            success: true,
            message: "OK",
            data: {
                appName: manifest.appName,
                version: manifest.appVersion,
                uptime: formatUptime(Date.now() - start),
                pid: process.pid,
            },
        });
    };
}
