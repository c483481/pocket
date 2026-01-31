import { baseValidator } from "../base.validator";

export class AuthValidator {
    static LoginPayload = baseValidator.compile({
        username: "string|empty:false|required|min:2|max:100",
        password: "string|empty:false|required|min:5|max:255",
        fingerprint: "string|empty:false|required|min:10|max:10",
        ip: "string|empty:false|required|min:3|max:50",
        $$strict: true,
    });

    static RefreshTokenPayload = baseValidator.compile({
        refreshToken: "string|empty:false|required|min:20|max:20",
        fingerprint: "string|empty:false|required|min:10|max:10",
        ip: "string|empty:false|required|min:3|max:50",
        $$strict: true,
    });

    static LogoutPayload = baseValidator.compile({
        refreshToken: "string|empty:false|required|min:20|max:20",
        fingerprint: "string|empty:false|required|min:10|max:10",
        $$strict: true,
    });
}
