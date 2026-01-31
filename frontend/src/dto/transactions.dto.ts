import { TransactionType } from "@/constants/transaction";
import { AccountsResult } from "./accounts.dto";
import { BaseResult } from "./common.dto";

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
}
