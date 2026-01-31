import { BaseResult, BaseUpdateAttribute } from "./common.dto";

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
}

export interface UpdateReceivablesPayload extends BaseUpdateAttribute {
    contactNumber: string;
    paidAmount: number;
    dueDate: number;
}
