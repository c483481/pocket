import { config } from "../../../config";
import { KB, MB } from "../../../constants/file";
import { pubsubEvent } from "../../../constants/pubsub-symbole.constant";
import { FilesRepository } from "../../../contract/repository.contract";
import { AppDataSource } from "../../../module/datasource.module";
import { pubSub } from "../../../module/pubsub.module";
import { ONE_MINUTE_IN_SECOND, ONE_SECOND_IN_SECOND } from "../../../utils/date.utils";
import { ChunkInfo } from "../../dto/general/files.dto";
import { Files, FilesAttribute, FilesCreationAttribute } from "../../models/sql/files.model";
import { BaseRepository } from "../base.repository";
import { CopyDestinationOptions, CopySourceOptions, Client as MinioClient, PostPolicy, PostPolicyResult } from "minio";

export class SequelizeFilesRepository extends BaseRepository implements FilesRepository {
    private files!: typeof Files;
    private minio!: MinioClient;
    private readonly bucket = config.minioBucketName;

    init(datasource: AppDataSource): void {
        this.files = datasource.sqlModel.Files;
        this.minio = datasource.minio;
    }

    insert = async (payload: FilesCreationAttribute): Promise<FilesAttribute> => {
        return this.files.create(payload);
    };

    findByXid = async (xid: string): Promise<FilesAttribute | null> => {
        return this.files.findOne({
            where: {
                xid,
            },
        });
    };

    getPutPresignedUrl = async (path: string): Promise<string> => {
        return this.minio.presignedPutObject(this.bucket, path, ONE_SECOND_IN_SECOND * 5);
    };

    update = async (id: number, payload: Partial<FilesAttribute>, version: number): Promise<number> => {
        const result = await this.files.update(payload, {
            where: {
                id,
                version,
            },
        });

        return result[0];
    };

    getFileUrl = async (path: string): Promise<string> => {
        return this.minio.presignedGetObject(this.bucket, path, ONE_SECOND_IN_SECOND * 5);
    };

    getPostPresingedUrl = async (file: FilesAttribute, index: number): Promise<PostPolicyResult> => {
        const policy = this.getPostPolicy(file, index);

        const url = await this.minio.presignedPostPolicy(policy);

        return url;
    };

    combineLargeFile = async (file: FilesAttribute): Promise<void> => {
        const chunkPath = `${this.getPath(file.xid)}/`;

        const objectCh = this.minio.listObjects(this.bucket, chunkPath, true);

        const chunks: ChunkInfo[] = [];

        for await (const object of objectCh) {
            const parts = object.name.split("/");

            const chunkNum = parseInt(parts[parts.length - 1], 10);

            chunks.push({
                index: chunkNum,
                key: object.name as string,
            });
        }

        chunks.sort((a, b) => a.index - b.index);

        const sources: CopySourceOptions[] = chunks.map((chunk) => {
            return new CopySourceOptions({
                Bucket: this.bucket,
                Object: chunk.key,
            });
        });

        const dest = new CopyDestinationOptions({
            Bucket: this.bucket,
            Object: file.path,
            UserMetadata: {
                "Content-Type": this.getContentType(file.mimeType),
            },
        });

        await this.minio.composeObject(dest, sources);

        await Promise.all(chunks.map((chunk) => this.minio.removeObject(this.bucket, chunk.key)));
    };

    insertMany = async (payloads: FilesCreationAttribute[]): Promise<FilesAttribute[]> => {
        return this.files.bulkCreate(payloads);
    };

    publishCreate = (payload: FilesCreationAttribute): void => {
        pubSub.publish(pubsubEvent.createFiles, payload);
    };

    publishBulkCreate = (payloads: FilesCreationAttribute[]): void => {
        pubSub.publish(pubsubEvent.bulkCreateFiles, payloads);
    };

    private getPostPolicy = (file: FilesAttribute, index: number): PostPolicy => {
        const totalChunk = Math.ceil(file.size / (5 * MB));

        const policy = new PostPolicy();

        policy.setBucket(this.bucket);

        const chunkPath = this.getPath(file.xid);

        policy.setKey(`${chunkPath}/${index}`);

        const duration = 2 * ONE_MINUTE_IN_SECOND;
        policy.setExpires(new Date(Date.now() + duration));

        const start = index * (5 * MB);

        const end = Math.min(start + 5 * MB, file.size);

        policy.setContentLengthRange(0, end - start + KB);

        policy.setContentType(this.getContentType(file.mimeType));

        policy.setUserMetaData({
            "upload-id": `${file.xid}-${index}`,
            "chunk-number": index,
            "total-chunks": totalChunk,
        });

        return policy;
    };

    private getPath = (xid: string): string => {
        return `uploads/chunks/${xid}`;
    };

    private getContentType = (ext: string): string => {
        switch (ext.toLocaleLowerCase()) {
            case "jpg":
            case "jpeg":
                return "image/jpeg";
            case "png":
                return "image/png";
            case "pdf":
                return "application/pdf";
            default:
                return "application/octet-stream";
        }
    };
}
