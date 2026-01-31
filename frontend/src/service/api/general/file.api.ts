import { CHUNK_FILE } from "@/constants/file";
import { GetDetail_Payload, Responses } from "@/dto/common.dto";
import { FilesResult, LargeFileResult } from "@/dto/file.dto";
import { CreateFileBuilder } from "../../builder/file/create.builder";
import { FileBuilder } from "../../builder/file/file.builder";
import { AUTH_API, IMAGE_API } from "../common.api";
import { ulid } from "ulidx";

export const uploadSmallFilesApi = async (files: CreateFileBuilder[]) => {
    return Promise.all(files.map((file) => uploadSmallFile(file)));
};

export const uploadFileApi = async (file: FileBuilder): Promise<FilesResult> => {
    const result = await AUTH_API.post<Responses<FilesResult>>("/files", {
        name: file.getName(),
    });

    const createFileBuilder = new CreateFileBuilder(file, result.data.data.xid);

    await uploadSmallFile(createFileBuilder);

    return result.data.data;
};

const uploadSmallFile = async (file: CreateFileBuilder) => {
    const fileResponse = await AUTH_API.post<Responses<string>>(`/files/${file.getXid()}/generate`);

    await IMAGE_API.put(fileResponse.data.data, file.getFile(), {
        headers: {
            "Content-Type": file.getFile().type,
        },
    });

    await AUTH_API.patch(`/files/${file.getXid()}`);
};

export const getFileInformationApi = async (payload: GetDetail_Payload): Promise<FilesResult> => {
    const response = await AUTH_API.get<Responses<FilesResult>>(`/files/${payload.xid}`);

    return response.data.data;
};

export const getFileApi = async (xid: string): Promise<FileBuilder> => {
    const response = await AUTH_API.get<Responses<string>>(`/files/${xid}/url`);

    if (!response.data.data) return new FileBuilder(new File([], ""));

    const file = await IMAGE_API.get(response.data.data, {
        responseType: "blob",
    });

    return new FileBuilder(
        new File([file.data], `${ulid()}.${file.data.type.split("/")[1]}`, { type: file.data.type })
    );
};

export const uploadLargeFile = async (file: CreateFileBuilder, callback?: (str: string) => void) => {
    const fileResponse = await AUTH_API.post<Responses<LargeFileResult[]>>(`/files/${file.getXid()}/generate-large`);
    const data = fileResponse.data.data;
    const size = file.getFile().size;
    const rawFile = file.getFile();

    if (callback) {
        callback("0 %");
    }

    const batchSize = 2;

    for (let batchIndex = 0; batchIndex < data.length; batchIndex += batchSize) {
        const batch = data.slice(batchIndex, batchIndex + batchSize);

        const uploadPromise = batch.map(async (item) => {
            const { start, end } = getChunkRange(item.index, size);

            const chunk = rawFile.slice(start, end);

            const formData = new FormData();
            Object.entries(item.formData).forEach(([key, value]) => {
                formData.append(key, value);
            });
            formData.append("file", chunk);

            await IMAGE_API.post(item.url, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
        });

        await Promise.all(uploadPromise);

        if (batchIndex + batchSize < data.length) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }

        if (callback) {
            const progress = Math.floor(((batchIndex + batchSize) / data.length) * 100);
            callback(`${progress} %`);
        }
    }
    if (callback) {
        callback("mengcompress file");
    }

    await AUTH_API.post(`/files/${file.getXid()}/finish-upload`);

    await AUTH_API.patch(`/files/${file.getXid()}`);
    if (callback) {
        callback("Finish");
    }
};

const getChunkRange = (chunkNumber: number, fileSize: number): { start: number; end: number } => {
    const start = chunkNumber * CHUNK_FILE;
    const end = Math.min(start + CHUNK_FILE, fileSize);

    return {
        start,
        end,
    };
};
