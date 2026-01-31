import { DEFAULT_INTERNAL_ERROR } from "./message.handler";

export interface Responses {
    status: number;
    success: boolean;
    message: string;
    code: string;
    data?: unknown;
}

export interface RequestResponse {
    status: number;
    success: boolean;
    message: string;
}

export class ErrorResponse extends Error {
    private error!: Responses;
    constructor(err: Responses) {
        super(err.code);
        this.error = err;
    }

    getError(): Responses {
        return this.error;
    }
}

export class MapErrorResponse {
    private error: Map<string, ErrorResponse> = new Map();
    private readonly internalError = new ErrorResponse(DEFAULT_INTERNAL_ERROR);
    init(response: Record<string, RequestResponse>): void {
        Object.entries(response).map(([key, value]) => {
            this.error.set(key, new ErrorResponse(Object.assign(value, { code: key })));
        });
        // clear response
        response = {};
    }

    getError(str: string): ErrorResponse {
        if (typeof str !== "string") {
            return this.internalError;
        }
        const response = this.error.get(str);

        return response || this.internalError;
    }

    badError(data?: unknown): ErrorResponse {
        return new ErrorResponse({
            code: "E_REQ_0",
            status: 400,
            success: false,
            message: "bad request",
            data,
        });
    }

    getIntegrationError(code: string, data: { code: string; message: string }): ErrorResponse {
        return new ErrorResponse({
            code: `E_INTG_${code}`,
            status: 500,
            success: false,
            message: "integration error",
            data,
        });
    }
}
