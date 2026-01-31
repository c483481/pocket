export type FindResult<T> = {
    rows: T[];
    count: number;
};

export type ListResult<T> = {
    items: T[];
    count: number;
};

export type UserSession = {
    xid: string;
    username: string;
    ip: string;
};

export type List_Payload = {
    skip: number;
    limit: number;
    sortBy: string;
    showAll: boolean;
    filters: Record<string, string>;
    usersSession: UserSession;
    join: string[];
    attributes: string[];
    messages: string[];
};

export type GetDetail_Payload = {
    xid: string;
    userSession: UserSession;
    join: string[];
    attributes: string[];
    messages: string[];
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
    reason?: string;
    at: Date;
    state?: string;
};

export type BaseAttribute = {
    xid: string;
    updatedAt: Date;
    createdAt: Date;
    deletedAt: Date | null;
    modifiedBy: ModifiedBy;
    createdBy: ModifiedBy;
    version: number;
};

export type BaseResult = {
    xid: string;
    updatedAt: number;
    createdAt: number;
    createdBy: ModifiedBy;
    modifiedBy: ModifiedBy;
    version: number;
};

export type UserAuthToken = {
    x: string;
    u: string;
    ip: string;
};

export type EncodeToken = {
    data: UserAuthToken;
};

export type JwtResult = {
    token: string;
    lifeTime: number;
};

export type BaseUpdateAttribute = {
    xid: string;
    version: number;
    userSession: UserSession;
};

export type Token = {
    token: string;
    lifeTime: number;
};
