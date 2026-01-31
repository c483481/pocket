import { Request, Response } from "express";
import { AppServiceMap, AuthService } from "../../../contract/service.contract";
import { getIp, WrapAppHandler } from "../../../handler/default.handler";
import { errorResponses } from "../../../response";
import { getForceUserSession } from "../../../utils/helper.utils";
import { LoginPayload, LogoutPayload, OauthLoginPayload, RefreshTokenPayload } from "../../dto/general/auth.dto";
import { checkLogin } from "../../middleware/login.middleware";
import { validate } from "../../validates";
import { AuthValidator } from "../../validates/general/auth.validator";
import { BaseController } from "../base.controller";
import { verifyTurnstile } from "../../middleware/turnstile.middleware";

export class AuthController extends BaseController {
    constructor() {
        super("/auth");
    }

    private service!: AuthService;

    init(service: AppServiceMap): void {
        this.service = service.auth;
    }

    initRoute(): void {
        this.router.get("/google", this.getGoogleUrl);
        this.router.post("/google-session-token", WrapAppHandler(this.postGoogleSessionToken));
        this.router.post("/login", verifyTurnstile, WrapAppHandler(this.login));
        this.router.post("/refresh-token", WrapAppHandler(this.refreshToken));
        this.router.post("/logout", checkLogin, WrapAppHandler(this.logout));
    }

    getGoogleUrl = (_req: Request, res: Response): void => {
        res.redirect(this.service.getGoogleUrl());
        return;
    };

    postGoogleSessionToken = async (req: Request): Promise<unknown> => {
        const payload = req.body as OauthLoginPayload;

        if (!payload.code || typeof payload.code !== "string") {
            throw errorResponses.badError();
        }

        payload.ip = getIp(req);
        const fingreprint = req.header("X-FINGERPRINT");

        if (typeof fingreprint !== "string" || !fingreprint) {
            throw errorResponses.badError();
        }
        payload.fingerprint = fingreprint;
        const result = await this.service.getGoogleSessionToken(payload);

        return result;
    };

    login = async (req: Request): Promise<unknown> => {
        const payload = req.body as LoginPayload;
        payload.ip = getIp(req);
        const fingreprint = req.header("X-FINGERPRINT");

        if (typeof fingreprint !== "string") {
            throw errorResponses.badError();
        }

        payload.fingerprint = fingreprint;

        validate(AuthValidator.LoginPayload, payload);

        const result = await this.service.login(payload);

        return result;
    };

    refreshToken = async (req: Request): Promise<unknown> => {
        const payload = req.body as RefreshTokenPayload;

        payload.ip = getIp(req);
        const fingerprint = req.header("X-FINGERPRINT");

        if (typeof fingerprint !== "string") {
            throw errorResponses.badError();
        }

        payload.fingerprint = fingerprint;

        validate(AuthValidator.RefreshTokenPayload, payload);

        const result = await this.service.refreshToken(payload);

        return result;
    };

    logout = async (req: Request): Promise<unknown> => {
        const payload = req.body as LogoutPayload;

        const fingerprint = req.header("X-FINGERPRINT");

        if (!fingerprint) {
            throw errorResponses.badError();
        }
        payload.fingerprint = fingerprint;

        validate(AuthValidator.LogoutPayload, payload);

        payload.userSession = getForceUserSession(req);

        await this.service.logout(payload);

        return "success";
    };
}
