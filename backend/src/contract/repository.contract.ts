import { PostPolicyResult } from "minio";
import { FindResult, List_Payload } from "../module/dto.module";
import { FilesAttribute, FilesCreationAttribute } from "../server/models/sql/files.model";
import { UsersAttribute, UsersCreationAttribute } from "../server/models/sql/users.model";

export interface AppRepositoryMap {
    users: UsersRepository;
    token: TokenRepository;
    files: FilesRepository;
    notification: NotificationRepository;
}

export interface UsersRepository {
    insert(payload: UsersCreationAttribute): Promise<UsersAttribute>;
    findByXid(xid: string): Promise<UsersAttribute | null>;
    findList(payload: List_Payload): Promise<FindResult<UsersAttribute>>;
    findByUsername(username: string): Promise<UsersAttribute | null>;
    findById(id: number): Promise<UsersAttribute | null>;
    findByEmail(email: string): Promise<UsersAttribute | null>;
    update(id: number, payload: Partial<UsersAttribute>, version: number): Promise<number>;
    findByXids(xids: Set<string>): Promise<UsersAttribute[]>;
}

export interface TokenRepository {
    save(token: string, userId: number): Promise<void>;
    get(token: string): Promise<number | null>;
    delete(token: string): Promise<void>;
}

export interface FilesRepository {
    insert(payload: FilesCreationAttribute): Promise<FilesAttribute>;
    findByXid(xid: string): Promise<FilesAttribute | null>;
    getPutPresignedUrl(path: string): Promise<string>;
    update(id: number, payload: Partial<FilesAttribute>, version: number): Promise<number>;
    getFileUrl(path: string): Promise<string>;
    getPostPresingedUrl(file: FilesAttribute, index: number): Promise<PostPolicyResult>;
    combineLargeFile(file: FilesAttribute): Promise<void>;
    publishCreate(payload: FilesCreationAttribute): void;
    insertMany(payloads: FilesCreationAttribute[]): Promise<FilesAttribute[]>;
    publishBulkCreate(payloads: FilesCreationAttribute[]): void;
}

export interface NotificationRepository {
    sendMail(to: string | string[], subject: string, text?: string, html?: string): Promise<void>;
}
