import { GetDetail_Payload, ListPayload, ListResult, Responses } from "@/dto/common.dto";
import { AUTH_API, clearFiltersValue } from "../common.api";
import { DefaultListPayload } from "@/constants/default";
import { CategoriesResult, CreateCategoriesPayload, UpdateCategoriesPayload } from "@/dto/categories.dto";

export const getListCategoriesApi = async (
    payload: ListPayload = DefaultListPayload
): Promise<ListResult<CategoriesResult>> => {
    payload.filters = clearFiltersValue(payload);

    const response = await AUTH_API.get<Responses<ListResult<CategoriesResult>>>("/categories", {
        params: payload,
    });

    return response.data.data;
};

export const getDetailCategoriesApi = async (payload: GetDetail_Payload): Promise<CategoriesResult> => {
    const { xid, ...query } = payload;

    const response = await AUTH_API.get<Responses<CategoriesResult>>(`/categories/${xid}`, {
        params: query,
    });

    return response.data.data;
};

export const putUpdateCategoriesApi = async (payload: UpdateCategoriesPayload): Promise<CategoriesResult> => {
    const { xid, ...body } = payload;

    const response = await AUTH_API.put<Responses<CategoriesResult>>(`/categories/${xid}`, body);

    return response.data.data;
};

export const postCreateCategoriesApi = async (payload: CreateCategoriesPayload): Promise<CategoriesResult> => {
    const response = await AUTH_API.post<Responses<CategoriesResult>>("/categories", payload);

    return response.data.data;
};

export const deleteCategoriesApi = async (payload: GetDetail_Payload): Promise<string> => {
    const response = await AUTH_API.delete<Responses<string>>(`/categories/${payload.xid}`);

    return response.data.data;
};
