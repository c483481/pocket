import { GetDetail_Payload } from "../module/dto.module";
import {
    LoginPayload,
    LoginResult,
    LogoutPayload,
    OauthLoginPayload,
    RefreshTokenPayload,
    RefreshTokenResult,
} from "../server/dto/general/auth.dto";
import { CreateFilesPayload, FilesResult, UploadResult } from "../server/dto/general/files.dto";

export interface AppServiceMap {
    auth: AuthService;
    files: FilesService;
}

export interface AuthService {
    login(payload: LoginPayload): Promise<LoginResult>;
    refreshToken(payload: RefreshTokenPayload): Promise<RefreshTokenResult>;
    logout(payload: LogoutPayload): Promise<void>;
    getGoogleUrl(): string;
    getGoogleSessionToken(payload: OauthLoginPayload): Promise<LoginResult>;
}

export interface FilesService {
    create(payload: CreateFilesPayload): Promise<FilesResult>;
    getDetail(payload: GetDetail_Payload): Promise<FilesResult>;
    getPutPresignedUrl(payload: GetDetail_Payload): Promise<string>;
    updateUploaded(payload: GetDetail_Payload): Promise<void>;
    getFileUrl(payload: GetDetail_Payload): Promise<string>;
    getPostPresingedUrl(payload: GetDetail_Payload): Promise<UploadResult[]>;
    combineLargeFile(payload: GetDetail_Payload): Promise<void>;
}
