import { ulid } from "ulidx";
import { Path } from "../../../constants/path";
import { AppRepositoryMap, FilesRepository } from "../../../contract/repository.contract";
import { checkValue, composeAttribueResult, composeResult, createData, updateData } from "../../../utils/helper.utils";
import { CreateFilesPayload, FilesResult, UploadResult } from "../../dto/general/files.dto";
import { FilesAttribute, FilesCreationAttribute } from "../../models/sql/files.model";
import { BaseService } from "../base.service";
import { FilesService } from "../../../contract/service.contract";
import { GetDetail_Payload } from "../../../module/dto.module";
import { MB } from "../../../constants/file";
import { errorResponses } from "../../../response";
import { pubSub, PubSubAck } from "../../../module/pubsub.module";
import { pubsubEvent } from "../../../constants/pubsub-symbole.constant";

export class Files extends BaseService implements FilesService {
    private filesRepo!: FilesRepository;
    private readonly maxSize = 5 * MB;
    private readonly maxUploadFile = 400 * MB;

    init(repository: AppRepositoryMap): void {
        this.filesRepo = repository.files;

        pubSub.subscribe(pubsubEvent.createFiles, this.createFiles);
        pubSub.subscribe(pubsubEvent.bulkCreateFiles, this.createFilesMany);
    }

    create = async (payload: CreateFilesPayload): Promise<FilesResult> => {
        const { name, userSession } = payload;

        const [fullFileName, size] = name.split("|");

        const [fileName, ext] = fullFileName.split(".");

        const createdValues = createData<FilesCreationAttribute>(
            {
                name: fileName,
                size: Number(size),
                mimeType: ext,
                path: `${Path.UPLOAD}/${ulid()}.${ext}`,
                isUploaded: false,
            },
            { userSession }
        );

        const result = await this.filesRepo.insert(createdValues);

        return composeFiles(result);
    };

    getDetail = async (payload: GetDetail_Payload): Promise<FilesResult> => {
        const { xid, attributes } = payload;

        const file = await this.filesRepo.findByXid(xid);

        if (!file) {
            throw errorResponses.getError("E_FOUND_1");
        }

        return composeFiles(file, attributes);
    };

    getPutPresignedUrl = async (payload: GetDetail_Payload): Promise<string> => {
        const { xid } = payload;

        const file = await this.filesRepo.findByXid(xid);

        if (!checkValue(file)) {
            throw new Error("File not found");
        }

        if (Number(file.size) > this.maxSize) {
            throw errorResponses.getError("E_FILE_1");
        }

        if (file.isUploaded) {
            throw errorResponses.getError("E_FILE_2");
        }

        const result = await this.filesRepo.getPutPresignedUrl(file.path);

        const url = new URL(result);

        return `${url.pathname}${url.search}`;
    };

    updateUploaded = async (payload: GetDetail_Payload): Promise<void> => {
        const { xid, userSession } = payload;

        const file = await this.filesRepo.findByXid(xid);

        if (!checkValue(file)) {
            throw new Error("File not found");
        }

        if (file.isUploaded) {
            throw errorResponses.getError("E_FILE_2");
        }

        const updatedValues = updateData<FilesAttribute>(
            file,
            {
                isUploaded: true,
            },
            { userSession }
        );

        const result = await this.filesRepo.update(file.id, updatedValues, file.version);

        if (result <= 0) {
            throw errorResponses.getError("E_VER_1");
        }
    };

    getFileUrl = async (payload: GetDetail_Payload): Promise<string> => {
        const { xid } = payload;

        const file = await this.filesRepo.findByXid(xid);

        if (!checkValue(file)) {
            throw new Error("File not found");
        }

        if (!file.isUploaded) {
            throw errorResponses.getError("E_FILE_3");
        }

        const result = await this.filesRepo.getFileUrl(file.path);

        const url = new URL(result);

        return `${url.pathname}${url.search}`;
    };

    getPostPresingedUrl = async (payload: GetDetail_Payload): Promise<UploadResult[]> => {
        const { xid } = payload;

        const file = await this.filesRepo.findByXid(xid);

        if (!checkValue(file)) {
            throw new Error("File not found");
        }

        if (Number(file.size) > this.maxUploadFile) {
            throw errorResponses.getError("E_FILE_1");
        }

        if (file.isUploaded) {
            throw errorResponses.getError("E_FILE_2");
        }

        const totalChunk = Math.ceil(Number(file.size) / this.maxSize);

        const result = await Promise.all(
            Array.from({ length: totalChunk }).map(async (_, index): Promise<UploadResult> => {
                const presignedUrl = await this.filesRepo.getPostPresingedUrl(file, index);

                const url = new URL(presignedUrl.postURL);

                return {
                    url: url.pathname + url.search,
                    formData: presignedUrl.formData,
                    index,
                };
            })
        );

        return result;
    };

    combineLargeFile = async (payload: GetDetail_Payload): Promise<void> => {
        const { xid, userSession } = payload;

        const file = await this.filesRepo.findByXid(xid);

        if (!checkValue(file)) {
            throw new Error("File not found");
        }

        if (file.isUploaded) {
            throw errorResponses.getError("E_FILE_2");
        }

        await this.filesRepo.combineLargeFile(file);

        const updatedValues = updateData<FilesAttribute>(
            file,
            {
                isUploaded: true,
            },
            { userSession }
        );

        const result = await this.filesRepo.update(file.id, updatedValues, file.version);

        if (result <= 0) {
            throw errorResponses.getError("E_VER_1");
        }
    };

    private createFiles = async (payload: FilesCreationAttribute): Promise<PubSubAck> => {
        try {
            await this.filesRepo.insert(payload);
            return PubSubAck.ACK;
        } catch {
            return PubSubAck.Retry;
        }
    };

    private createFilesMany = async (payloads: FilesCreationAttribute[]): Promise<PubSubAck> => {
        try {
            await this.filesRepo.insertMany(payloads);
            return PubSubAck.ACK;
        } catch {
            return PubSubAck.Retry;
        }
    };
}

export function composeFiles(row: FilesAttribute, attribute: string[] = []): FilesResult {
    const result: FilesResult = composeResult(row, {
        name: row.name,
        size: Number(row.size),
        mimeType: row.mimeType,
        path: row.path,
        isUploaded: row.isUploaded,
    });

    return composeAttribueResult(result, attribute);
}
