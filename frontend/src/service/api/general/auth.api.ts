import { AuthResult, LoginPayload, LogoutPayload, OauthPayload } from "@/dto/auth.dto";
import { ANONYMOUS_API, AUTH_API } from "../common.api";
import { Responses } from "@/dto/common.dto";

export const login = async (payload: LoginPayload): Promise<AuthResult> => {
    const response = await ANONYMOUS_API.post<Responses<AuthResult>>(
        "/auth/login",
        {
            username: payload.username,
            password: payload.password,
        },
        {
            headers: {
                "X-FINGERPRINT": payload.fingerprint,
                "X-TURNSTILE": payload.turnstile,
            },
        }
    );

    return response.data.data;
};

export const logout = async (payload: LogoutPayload): Promise<void> => {
    return AUTH_API.post(
        "/auth/logout",
        {
            refreshToken: payload.refreshToken,
        },
        {
            headers: {
                "X-FINGERPRINT": payload.fingerprint,
            },
        }
    );
};

export const oAuthLogin = async (payload: OauthPayload): Promise<AuthResult> => {
    const response = await ANONYMOUS_API.post<Responses<AuthResult>>(
        "/auth/google-session-token",
        {
            code: payload.code,
        },
        {
            headers: {
                "X-FINGERPRINT": payload.fingerprint,
            },
        }
    );

    return response.data.data;
};
