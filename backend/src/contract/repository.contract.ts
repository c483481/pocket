import { PostPolicyResult } from "minio";
import { FindResult, List_Payload } from "../module/dto.module";
import { FilesAttribute, FilesCreationAttribute } from "../server/models/sql/files.model";
import { UsersAttribute, UsersCreationAttribute } from "../server/models/sql/users.model";
import { AccountsAttribute, AccountsCreationAttribute } from "../server/models/sql/accounts.model";
import { TransactionsAttribute, TransactionsCreationAttribute } from "../server/models/sql/transactions.model";
import { ReceivablesAttribute, ReceivablesCreationAttribute } from "../server/models/sql/receivables.model";
import { InvesmentsAttribute, InvesmentsCreationAttribute } from "../server/models/sql/invesments.model";
import { CategoriesAttribute, CategoriesCreationAttribute } from "../server/models/sql/categories.model";

export interface AppRepositoryMap {
    users: UsersRepository;
    token: TokenRepository;
    files: FilesRepository;
    notification: NotificationRepository;
    // Financial Modules
    accounts: AccountsRepository;
    transactions: TransactionsRepository;
    receivables: ReceivablesRepository;
    invesments: InvesmentsRepository;
    categories: CategoriesRepository;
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

// --- Financial Interfaces ---

export interface AccountsRepository {
    insert(payload: AccountsCreationAttribute): Promise<AccountsAttribute>;
    findList(payload: List_Payload): Promise<FindResult<AccountsAttribute>>;
    findById(id: number): Promise<AccountsAttribute | null>;
    findByXid(xid: string): Promise<AccountsAttribute | null>;
    update(id: number, payload: Partial<AccountsAttribute>, version: number): Promise<number>;
}

export interface TransactionsRepository {
    insert(payload: TransactionsCreationAttribute): Promise<TransactionsAttribute>;
    findList(payload: List_Payload): Promise<FindResult<TransactionsAttribute>>;
    findById(id: number): Promise<TransactionsAttribute | null>;
    findByXid(xid: string): Promise<TransactionsAttribute | null>;
    update(id: number, payload: Partial<TransactionsAttribute>, version: number): Promise<number>;
}

export interface ReceivablesRepository {
    insert(payload: ReceivablesCreationAttribute): Promise<ReceivablesAttribute>;
    findList(payload: List_Payload): Promise<FindResult<ReceivablesAttribute>>;
    findById(id: number): Promise<ReceivablesAttribute | null>;
    findByXid(xid: string): Promise<ReceivablesAttribute | null>;
    update(id: number, payload: Partial<ReceivablesAttribute>, version: number): Promise<number>;
}

export interface InvesmentsRepository {
    insert(payload: InvesmentsCreationAttribute): Promise<InvesmentsAttribute>;
    findList(payload: List_Payload): Promise<FindResult<InvesmentsAttribute>>;
    findById(id: number): Promise<InvesmentsAttribute | null>;
    findByXid(xid: string): Promise<InvesmentsAttribute | null>;
    update(id: number, payload: Partial<InvesmentsAttribute>, version: number): Promise<number>;
}

export interface CategoriesRepository {
    insert(payload: CategoriesCreationAttribute): Promise<CategoriesAttribute>;
    findList(payload: List_Payload): Promise<FindResult<CategoriesAttribute>>;
    findById(id: number): Promise<CategoriesAttribute | null>;
    findByXid(xid: string): Promise<CategoriesAttribute | null>;
    update(id: number, payload: Partial<CategoriesAttribute>, version: number): Promise<number>;
}
