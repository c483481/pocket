import { BaseResult, BaseUpdateAttribute } from "./common.dto";

export interface InvesmentsResult extends BaseResult {
    name: string;
    amount: number;
    currentAmount: number;
    startDate: number;
    maturityDate: number | null;
    isActive: boolean;
}

export interface CreateInvesmentsPayload {
    accountXid: string;
    name: string;
    amount: number;
    startDate: number;
    maturityDate: number | null;
}

export interface UpdateInvesmentsPayload extends BaseUpdateAttribute {
    currentAmount: number;
    maturityDate: number | null;
}
