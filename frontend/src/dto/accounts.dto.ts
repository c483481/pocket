import { BaseResult, BaseUpdateAttribute } from "./common.dto";

export interface AccountsResult extends BaseResult {
    name: string;
    accountNumber: string | null;
    balance: number;
}

export interface CreateAccountsPayload {
    name: string;
    accountNumber?: string | null;
    balance: number;
}

export interface UpdateAccountsPayload extends BaseUpdateAttribute {
    name: string;
    accountNumber: string | null;
    balance: number;
}
