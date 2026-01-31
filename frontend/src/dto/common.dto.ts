export type Responses<T> = {
    message: string;
    success: boolean;
    data: T;
};

export type ModifiedBy = {
    xid: string;
    username: string;
    ip: string;
};

export type ModifiedByWithReason = {
    xid: string;
    username: string;
    ip: string;
    reason: string;
    at: Date;
    state?: string;
};

export type ListResult<T> = {
    items: T[];
    count: number;
};

export type BaseResult = {
    xid: string;
    updatedAt: number;
    createdAt: number;
    createdBy: ModifiedBy;
    modifiedBy: ModifiedBy;
    version: number;
};

export type BaseUpdateAttribute = {
    xid: string;
    version: number;
};

export type Token = {
    token: string;
    lifeTime: number;
};

export type LimitType = 5 | 10 | 15 | 30 | 50;

export interface ListPayload {
    skip?: number;
    limit?: LimitType;
    sortBy?: string;
    showAll?: boolean;
    filters?: Record<string, unknown>;
    join?: string;
    attribute?: string;
    messages?: string;
}

export interface SelectValueType<T> {
    value: T;
    label: string;
}

export interface GetDetail_Payload {
    xid: string;
    join?: string;
    attribute?: string;
    messages?: string;
}
