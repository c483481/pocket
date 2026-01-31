import { BaseResult, BaseUpdateAttribute, UserSession } from "../../../module/dto.module";

export interface ReceivablesResult extends BaseResult {
    borrowerName: string;
    contactNumber: string;
    amount: number;
    paidAmount: number;
    dueDate: number;
    isPaid: boolean;
}

export interface CreateReceivablesPayload {
    accountXid: string;
    borrowerName: string;
    contactNumber: string;
    amount: number;
    paidAmount: number;
    dueDate: number;
    userSession: UserSession;
}

export interface UpdateReceivablesPayload extends BaseUpdateAttribute {
    contactNumber: string;
    paidAmount: number;
    dueDate: number;
}
