import { MapErrorResponse } from "./handler/responses.handler";

export const errorResponses: MapErrorResponse = new MapErrorResponse();

export function initErrorResponse(): void {
    errorResponses.init({
        E_FOUND_1: {
            status: 404,
            success: false,
            message: "Recource Not Found",
        },
        E_AUTH_1: {
            status: 401,
            success: false,
            message: "Unauthorize",
        },
        E_AUTH_2: {
            status: 400,
            success: false,
            message: "password doesn't match",
        },
        E_AUTH_3: {
            status: 400,
            success: false,
            message: "username already taken",
        },
        E_AUTH_4: {
            status: 401,
            success: false,
            message: "User status is inactive",
        },
        E_AUTH_5: {
            status: 401,
            success: false,
            message: "User status is inactive",
        },
        E_REQ_1: {
            status: 400,
            success: false,
            message: "Bad Request",
        },
        E_REQ_2: {
            status: 400,
            success: false,
            message: "Recourse Already Deleted",
        },
        E_REQ_3: {
            status: 400,
            success: false,
            message: "Resource has reached the limit",
        },
        E_REQ_4: {
            status: 400,
            success: false,
            message: "Resource can't be update or delete",
        },
        E_REQ_5: {
            status: 400,
            success: false,
            message: "Not Enough Balance",
        },
        E_REQ_8: {
            status: 400,
            success: false,
            message: "Duplicate resource",
        },
        E_FILE_1: {
            status: 400,
            success: false,
            message: "File too large",
        },
        E_FILE_2: {
            status: 400,
            success: false,
            message: "File already uploaded",
        },
        E_FILE_3: {
            status: 400,
            success: false,
            message: "File has not been uploaded",
        },
        E_FILE_4: {
            status: 400,
            success: false,
            message: "File too small",
        },
        E_VER_1: {
            status: 400,
            success: false,
            message: "invalid version",
        },
        E_ERR_1: {
            status: 400,
            success: false,
            message: "Failed while update recource",
        },
        E_INTG_1: {
            status: 503,
            success: false,
            message: "Integration Error",
        },
        E_MID_1: {
            status: 403,
            success: false,
            message: "Forbidden",
        },
        E_MID_2: {
            status: 401,
            success: false,
            message: "Unauthorize",
        },
        E_MID_3: {
            status: 400,
            success: false,
            message: "Invalid IP",
        },
        E_MID_4: {
            status: 400,
            success: false,
            message: "Invalid Origin",
        },
        E_TIME_1: {
            status: 400,
            success: false,
            message: "Invalid Time Range",
        },
    });
}
