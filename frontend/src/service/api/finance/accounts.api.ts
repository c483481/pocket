import { GetDetail_Payload, ListPayload, ListResult, Responses } from "@/dto/common.dto";
import { AUTH_API, clearFiltersValue } from "../common.api";
import { DefaultListPayload } from "@/constants/default";
import { AccountsResult, CreateAccountsPayload } from "@/dto/accounts.dto";

export const getListAccountsApi = async (
    payload: ListPayload = DefaultListPayload
): Promise<ListResult<AccountsResult>> => {
    payload.filters = clearFiltersValue(payload);

    const response = await AUTH_API.get<Responses<ListResult<AccountsResult>>>("/accounts", {
        params: payload,
    });

    return response.data.data;
};

export const getDetailAccountsApi = async (payload: GetDetail_Payload): Promise<AccountsResult> => {
    const { xid, ...query } = payload;

    const response = await AUTH_API.get<Responses<AccountsResult>>(`/accounts/${xid}`, {
        params: query,
    });

    return response.data.data;
};

export const postCreateAccountsApi = async (payload: CreateAccountsPayload): Promise<AccountsResult> => {
    const response = await AUTH_API.post<Responses<AccountsResult>>("/accounts", payload);

    return response.data.data;
};
