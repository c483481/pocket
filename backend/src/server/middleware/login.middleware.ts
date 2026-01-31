import { NextFunction, Request, Response } from "express";
import { jwtModule } from "../../module/jwt.module";
import { errorResponses } from "../../response";
import { compareString } from "../../utils/compare.utils";

export function checkLogin(req: Request, _res: Response, next: NextFunction): void {
    const accessToken = req.headers.authorization;
    if (!accessToken) {
        return next(errorResponses.getError("E_MID_2"));
    }
    const token = getValidToken(accessToken);

    if (!token) {
        return next(errorResponses.getError("E_MID_2"));
    }

    try {
        const verification = jwtModule.verify(token);

        delete req.headers.authorization;

        const { data } = verification;

        const ip = req.defaultIP;

        if (!ip) {
            return next(errorResponses.getError("E_MID_2"));
        }

        if (!compareString(data.ip, ip)) {
            return next(errorResponses.getError("E_MID_3"));
        }

        req.userSession = {
            xid: data.x,
            username: data.u,
            ip: data.ip,
        };

        return next();
    } catch {
        next(errorResponses.getError("E_MID_1"));
    }
}

function getValidToken(token: unknown): string | null {
    if (typeof token !== "string") {
        return null;
    }

    const [type, validToken] = token.split(" ");

    if (!compareString(type, "Bearer") || !validToken) {
        return null;
    }

    return validToken;
}
