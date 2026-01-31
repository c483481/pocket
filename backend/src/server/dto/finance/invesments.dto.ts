import { BaseResult, BaseUpdateAttribute, UserSession } from "../../../module/dto.module";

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
    userSession: UserSession;
}

export interface UpdateInvesmentsPayload extends BaseUpdateAttribute {
    currentAmount: number;
    maturityDate: number | null;
    userSession: UserSession;
}
