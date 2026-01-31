import { TransactionType } from "../../../constants/transaction";
import { BaseResult, BaseUpdateAttribute, UserSession } from "../../../module/dto.module";

export interface CategoriesResult extends BaseResult {
    name: string;
    type: TransactionType;
}

export interface CreateCategoriesPayload {
    name: string;
    type: TransactionType;
    userSession: UserSession;
}

export interface UpdateCategoriesPayload extends BaseUpdateAttribute {
    name: string;
    type: TransactionType;
}
