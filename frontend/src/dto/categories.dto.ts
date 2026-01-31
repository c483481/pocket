import { TransactionType } from "@/constants/transaction";
import { BaseResult, BaseUpdateAttribute } from "./common.dto";

export interface CategoriesResult extends BaseResult {
    name: string;
    type: TransactionType;
}

export interface CreateCategoriesPayload {
    name: string;
    type: TransactionType;
}

export interface UpdateCategoriesPayload extends BaseUpdateAttribute {
    name: string;
    type: TransactionType;
}
