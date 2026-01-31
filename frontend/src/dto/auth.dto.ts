export interface AuthResult {
    accessToken: string;
    refreshToken: string;
}

export interface LoginPayload {
    username: string;
    password: string;
    fingerprint: string;
    turnstile: string;
}

export interface LogoutPayload {
    refreshToken: string;
    fingerprint: string;
}

export interface OauthPayload {
    code: string;
    fingerprint: string;
}
