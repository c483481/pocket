import { BaseResult, UserSession } from "../../../module/dto.module";

export interface CreateFilesPayload {
    name: string;
    userSession: UserSession;
}

export interface FilesResult extends BaseResult {
    name: string;
    size: number;
    mimeType: string;
    path: string;
    isUploaded: boolean;
}

export interface UploadResult {
    url: string;
    formData: Record<string, unknown>;
    index: number;
}

export interface ChunkInfo {
    key: string;
    index: number;
}
