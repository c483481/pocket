import { DefaultListPayload } from "@/constants/default";
import { GetDetail_Payload, ListPayload, ListResult, Responses } from "@/dto/common.dto";
import { CreateTransactionsPayload, TransactionsResult } from "@/dto/transactions.dto";
import { AUTH_API, clearFiltersValue } from "../common.api";

export const getListTransactionsApi = async (
    payload: ListPayload = DefaultListPayload
): Promise<ListResult<TransactionsResult>> => {
    payload.filters = clearFiltersValue(payload);

    const response = await AUTH_API.get<Responses<ListResult<TransactionsResult>>>("/transactions", {
        params: payload,
    });

    return response.data.data;
};

export const getDetailTransactionsApi = async (payload: GetDetail_Payload): Promise<TransactionsResult> => {
    const { xid, ...query } = payload;

    const response = await AUTH_API.get<Responses<TransactionsResult>>(`/transactions/${xid}`, {
        params: query,
    });

    return response.data.data;
};

export const postCreateTransactionsApi = async (payload: CreateTransactionsPayload): Promise<TransactionsResult> => {
    const response = await AUTH_API.post<Responses<TransactionsResult>>("/transactions", payload);

    return response.data.data;
};
