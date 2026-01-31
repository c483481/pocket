import { GetDetail_Payload, ListResult, List_Payload } from "../module/dto.module";
import {
    LoginPayload,
    LoginResult,
    LogoutPayload,
    OauthLoginPayload,
    RefreshTokenPayload,
    RefreshTokenResult,
} from "../server/dto/general/auth.dto";
import { CreateFilesPayload, FilesResult, UploadResult } from "../server/dto/general/files.dto";
import { AccountsResult, CreateAccountsPayload, UpdateAccountsPayload } from "../server/dto/finance/accounts.dto";
import {
    CategoriesResult,
    CreateCategoriesPayload,
    UpdateCategoriesPayload,
} from "../server/dto/finance/categories.dto";
import {
    CreateInvesmentsPayload,
    InvesmentsResult,
    UpdateInvesmentsPayload,
} from "../server/dto/finance/invesments.dto";
import {
    CreateReceivablesPayload,
    ReceivablesResult,
    UpdateReceivablesPayload,
} from "../server/dto/finance/receivables.dto";
import { CreateTransactionsPayload, TransactionsResult } from "../server/dto/finance/transactions.dto";

export interface AppServiceMap {
    auth: AuthService;
    files: FilesService;

    accounts: AccountsService;
    categories: CategoriesService;
    invesments: InvesmentsService;
    receivables: ReceivablesService;
    transactions: TransactionsService;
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

export interface AccountsService {
    create(payload: CreateAccountsPayload): Promise<AccountsResult>;
    update(payload: UpdateAccountsPayload): Promise<AccountsResult>;
    getList(payload: List_Payload): Promise<ListResult<AccountsResult>>;
    getDetail(payload: GetDetail_Payload): Promise<AccountsResult>;
}

export interface CategoriesService {
    create(payload: CreateCategoriesPayload): Promise<CategoriesResult>;
    update(payload: UpdateCategoriesPayload): Promise<CategoriesResult>;
    delete(payload: GetDetail_Payload): Promise<void>;
    getList(payload: List_Payload): Promise<ListResult<CategoriesResult>>;
    getDetail(payload: GetDetail_Payload): Promise<CategoriesResult>;
}

export interface InvesmentsService {
    create(payload: CreateInvesmentsPayload): Promise<InvesmentsResult>;
    update(payload: UpdateInvesmentsPayload): Promise<InvesmentsResult>;
    getList(payload: List_Payload): Promise<ListResult<InvesmentsResult>>;
    getDetail(payload: GetDetail_Payload): Promise<InvesmentsResult>;
    clearInvesment(payload: GetDetail_Payload & { accountXid: string }): Promise<void>;
}

export interface ReceivablesService {
    create(payload: CreateReceivablesPayload): Promise<ReceivablesResult>;
    update(payload: UpdateReceivablesPayload): Promise<ReceivablesResult>;
    getList(payload: List_Payload): Promise<ListResult<ReceivablesResult>>;
    getDetail(payload: GetDetail_Payload): Promise<ReceivablesResult>;
    clearReceivable(payload: GetDetail_Payload & { accountXid: string }): Promise<void>;
}

export interface TransactionsService {
    create(payload: CreateTransactionsPayload): Promise<TransactionsResult>;
    getList(payload: List_Payload): Promise<ListResult<TransactionsResult>>;
    getDetail(payload: GetDetail_Payload): Promise<TransactionsResult>;
}
