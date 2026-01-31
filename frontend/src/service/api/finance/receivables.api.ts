import { DefaultListPayload } from "@/constants/default";
import { GetDetail_Payload, ListPayload, ListResult, Responses } from "@/dto/common.dto";
import { AUTH_API, clearFiltersValue } from "../common.api";
import { CreateReceivablesPayload, ReceivablesResult, UpdateReceivablesPayload } from "@/dto/receivables.dto";

export const getListReceivablesApi = async (
    payload: ListPayload = DefaultListPayload
): Promise<ListResult<ReceivablesResult>> => {
    payload.filters = clearFiltersValue(payload);

    const response = await AUTH_API.get<Responses<ListResult<ReceivablesResult>>>("/receivables", {
        params: payload,
    });

    return response.data.data;
};

export const getDetailReceivablesApi = async (payload: GetDetail_Payload): Promise<ReceivablesResult> => {
    const { xid, ...query } = payload;

    const response = await AUTH_API.get<Responses<ReceivablesResult>>(`/receivables/${xid}`, {
        params: query,
    });

    return response.data.data;
};

export const putUpdateReceivablesApi = async (payload: UpdateReceivablesPayload): Promise<ReceivablesResult> => {
    const { xid, ...body } = payload;

    const response = await AUTH_API.put<Responses<ReceivablesResult>>(`/receivables/${xid}`, body);

    return response.data.data;
};

export const postCreateReceivablesApi = async (payload: CreateReceivablesPayload): Promise<ReceivablesResult> => {
    const response = await AUTH_API.post<Responses<ReceivablesResult>>("/receivables", payload);

    return response.data.data;
};

export const postClearReceivablesApi = async (
    payload: GetDetail_Payload & { accountXid: string }
): Promise<ReceivablesResult> => {
    const { xid, accountXid } = payload;
    const response = await AUTH_API.post<Responses<ReceivablesResult>>(`/receivables/${xid}/clear`, { accountXid });

    return response.data.data;
};
