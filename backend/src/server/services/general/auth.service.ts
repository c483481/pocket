import { AppRepositoryMap, TokenRepository, UsersRepository } from "../../../contract/repository.contract";
import { AuthService } from "../../../contract/service.contract";
import { google } from "../../../integrations/google";
import { bcryptModule } from "../../../module/bcrypt.module";
import { jwtModule } from "../../../module/jwt.module";
import { errorResponses } from "../../../response";
import { checkValue } from "../../../utils/helper.utils";
import { secureRandomString } from "../../../utils/random.utils";
import {
    LoginPayload,
    LoginResult,
    LogoutPayload,
    OauthLoginPayload,
    RefreshTokenPayload,
    RefreshTokenResult,
} from "../../dto/general/auth.dto";
import { BaseService } from "../base.service";

export class Auth extends BaseService implements AuthService {
    private usersRepo!: UsersRepository;
    private tokenRepo!: TokenRepository;

    init(repository: AppRepositoryMap): void {
        this.usersRepo = repository.users;
        this.tokenRepo = repository.token;
    }

    login = async (payload: LoginPayload): Promise<LoginResult> => {
        const { username, password, fingerprint, ip } = payload;

        const user = await this.usersRepo.findByUsername(username);

        if (!checkValue(user)) {
            throw new Error("User not found");
        }

        const match = await bcryptModule.compare(password, user.password);

        if (!match) {
            throw errorResponses.getError("E_AUTH_2");
        }

        const accessToken = jwtModule.issue({
            x: user.xid,
            u: user.name,
            ip,
        });

        const refreshToken = secureRandomString(20);

        await this.tokenRepo.save(`${refreshToken}:${fingerprint}`, user.id);

        return {
            accessToken: accessToken.token,
            refreshToken,
        };
    };

    getGoogleUrl = (): string => {
        return google.getUrl();
    };

    getGoogleSessionToken = async (payload: OauthLoginPayload): Promise<LoginResult> => {
        const { code, fingerprint, ip } = payload;

        const getToken = await google.getToken(code);

        const extractResult = await google.getUser(getToken.access_token);

        const user = await this.usersRepo.findByEmail(extractResult.email);

        if (!checkValue(user)) {
            throw new Error("User not found");
        }

        const accessToken = jwtModule.issue({
            x: user.xid,
            u: user.name,
            ip,
        });

        const refreshToken = secureRandomString(20);

        await this.tokenRepo.save(`${refreshToken}:${fingerprint}`, user.id);

        return {
            accessToken: accessToken.token,
            refreshToken,
        };
    };

    refreshToken = async (payload: RefreshTokenPayload): Promise<RefreshTokenResult> => {
        const { refreshToken, fingerprint, ip } = payload;
        const userId = await this.tokenRepo.get(`${refreshToken}:${fingerprint}`);
        if (!userId) {
            throw errorResponses.getError("E_FOUND_1");
        }

        const user = await this.usersRepo.findById(userId);

        if (!checkValue(user)) {
            throw new Error("User not found");
        }
        await this.tokenRepo.delete(`${refreshToken}:${fingerprint}`);

        const accessToken = jwtModule.issue({
            x: user.xid,
            u: user.name,
            ip,
        });

        const newRefreshToken = secureRandomString(20);

        await this.tokenRepo.save(`${newRefreshToken}:${fingerprint}`, user.id);

        return {
            accessToken: accessToken.token,
            newRefreshToken,
        };
    };

    logout = async (payload: LogoutPayload): Promise<void> => {
        const { userSession, fingerprint, refreshToken } = payload;

        const user = await this.usersRepo.findByXid(userSession.xid);

        if (!checkValue(user)) {
            throw new Error("User not found");
        }

        const userID = await this.tokenRepo.get(`${refreshToken}:${fingerprint}`);

        if (!userID) {
            throw errorResponses.getError("E_FOUND_1");
        }

        if (userID !== Number(user.id)) {
            throw errorResponses.getError("E_FOUND_1");
        }

        await this.tokenRepo.delete(`${refreshToken}:${fingerprint}`);

        console.log(`Logout success. User = ${user.xid}, IP: ${userSession.ip}`);
    };
}
