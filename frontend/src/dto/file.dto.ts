import { BaseResult } from "./common.dto";

export interface FilesResult extends BaseResult {
    name: string;
    size: number;
    mimeType: string;
    path: string;
    isUploaded: boolean;
}

export interface LargeFileResult {
    url: string;
    formData: Record<string, string>;
    index: number;
}
