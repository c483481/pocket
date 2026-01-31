import { UserSession } from "../../../module/dto.module";

export interface LoginPayload {
    username: string;
    password: string;
    fingerprint: string;
    ip: string;
}

export interface LoginResult {
    accessToken: string;
    refreshToken: string;
}

export interface RefreshTokenPayload {
    refreshToken: string;
    fingerprint: string;
    ip: string;
}

export interface RefreshTokenResult {
    newRefreshToken: string;
    accessToken: string;
}

export interface LogoutPayload {
    refreshToken: string;
    fingerprint: string;
    userSession: UserSession;
}

export interface OauthLoginPayload {
    fingerprint: string;
    code: string;
    ip: string;
}
