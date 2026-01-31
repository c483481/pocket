import { BaseResult, BaseUpdateAttribute, UserSession } from "../../../module/dto.module";

export interface AccountsResult extends BaseResult {
    name: string;
    accountNumber: string | null;
    balance: number;
}

export interface CreateAccountsPayload {
    name: string;
    accountNumber: string | null;
    balance: number;
    userSession: UserSession;
}

export interface UpdateAccountsPayload extends BaseUpdateAttribute {
    name: string;
    accountNumber: string | null;
    balance: number;
}
