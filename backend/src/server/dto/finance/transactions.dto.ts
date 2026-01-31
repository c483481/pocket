import { TransactionType } from "../../../constants/transaction";
import { BaseResult, UserSession } from "../../../module/dto.module";
import { AccountsResult } from "./accounts.dto";

export interface TransactionsResult extends BaseResult {
    amount: number;
    type: TransactionType;
    category: string;
    description: string | null;
    account?: AccountsResult;
}

export interface CreateTransactionsPayload {
    amount: number;
    categoryXid: string;
    accountXid: string;
    description: string | null;
    userSession: UserSession;
}
