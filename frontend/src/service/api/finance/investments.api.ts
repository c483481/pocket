import { DefaultListPayload } from "@/constants/default";
import { GetDetail_Payload, ListPayload, ListResult, Responses } from "@/dto/common.dto";
import { CreateInvesmentsPayload, InvesmentsResult, UpdateInvesmentsPayload } from "@/dto/invesments.dto";
import { AUTH_API, clearFiltersValue } from "../common.api";

export const getListInvestmentsApi = async (
    payload: ListPayload = DefaultListPayload
): Promise<ListResult<InvesmentsResult>> => {
    payload.filters = clearFiltersValue(payload);

    const response = await AUTH_API.get<Responses<ListResult<InvesmentsResult>>>("/investments", {
        params: payload,
    });

    return response.data.data;
};

export const getDetailInvestmentsApi = async (payload: GetDetail_Payload): Promise<InvesmentsResult> => {
    const { xid, ...query } = payload;

    const response = await AUTH_API.get<Responses<InvesmentsResult>>(`/investments/${xid}`, {
        params: query,
    });

    return response.data.data;
};

export const putUpdateInvestmentsApi = async (payload: UpdateInvesmentsPayload): Promise<InvesmentsResult> => {
    const { xid, ...body } = payload;

    const response = await AUTH_API.put<Responses<InvesmentsResult>>(`/investments/${xid}`, body);

    return response.data.data;
};

export const postCreateInvestmentsApi = async (payload: CreateInvesmentsPayload): Promise<InvesmentsResult> => {
    const response = await AUTH_API.post<Responses<InvesmentsResult>>("/investments", payload);

    return response.data.data;
};

export const postClearInvestmentsApi = async (
    payload: GetDetail_Payload & { accountXid: string }
): Promise<InvesmentsResult> => {
    const { xid, accountXid } = payload;
    const response = await AUTH_API.post<Responses<InvesmentsResult>>(`/investments/${xid}/clear`, { accountXid });

    return response.data.data;
};
