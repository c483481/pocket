import { Request } from "express";
import { isValid, ulid } from "ulidx";
import {
    BaseAttribute,
    BaseResult,
    GetDetail_Payload,
    List_Payload,
    ModifiedBy,
    UserSession,
} from "../module/dto.module";
import { compareString } from "./compare.utils";
import { toUnixEpoch } from "./date.utils";
import { parseToNumber, parseToString } from "./parse.utils";
import { errorResponses } from "../response";

export const DEFAULT_USER_SESSION_ANONYMUS: UserSession = {
    xid: "ANONYMOUS",
    username: "ANONYMOUS",
    ip: "0.0.0.0",
};

export const DefaultListPayload: List_Payload = {
    skip: 0,
    limit: 10,
    showAll: false,
    sortBy: "createdAt-desc",
    filters: {},
    join: [],
    attributes: [],
    messages: [],
    usersSession: DEFAULT_USER_SESSION_ANONYMUS,
} as const;

export function getForceUserSession(req: Request): UserSession {
    if (!req.userSession) throw new Error("User session not found");

    return req.userSession;
}

export function getListOption(req: Request): List_Payload {
    return {
        limit: parseToNumber(req.query.limit, 10),
        skip: parseToNumber(req.query.skip),
        sortBy: parseToString(req.query.sortBy),
        showAll: compareString(parseToString(req.query.showAll), "true"),
        filters: (req.query.filters as Record<string, string>) || {},
        usersSession: req.userSession || DEFAULT_USER_SESSION_ANONYMUS,
        join: parseJoin(req),
        attributes: parseAttribute(req),
        messages: parseMessages(req),
    };
}

export function getDetailOption(req: Request): GetDetail_Payload {
    const xid = req.params.xid;
    if (!xid) {
        throw errorResponses.getError("E_FOUND_1");
    }

    if (!isValid(xid)) {
        throw errorResponses.getError("E_FOUND_1");
    }

    return {
        xid,
        userSession: req.userSession || DEFAULT_USER_SESSION_ANONYMUS,
        join: parseJoin(req),
        attributes: parseAttribute(req),
        messages: parseMessages(req),
    };
}

export function parseMessages(req: Request): string[] {
    const messages = parseToString(req.query.messages, "");
    return messages ? messages.split(",") : [];
}

export function parseJoin(req: Request): string[] {
    const join = parseToString(req.query.join, "");

    return join ? join.split(",") : [];
}

export function parseAttribute(req: Request): string[] {
    const attributes = parseToString(req.query.attribute, "");
    return attributes ? attributes.split(",") : [];
}

export function getModifiedBy(data: UserSession): ModifiedBy {
    return {
        xid: data.xid,
        username: data.username,
        ip: data.ip,
    };
}

export function composeList<T, K>(arr: T[], fn: (val: T, attr?: string[]) => K, attr?: string[]): K[] {
    const items = arr.reduce((acc: K[], item: T) => {
        const newItem = fn(item, attr);
        acc.push(newItem);
        return acc;
    }, []);

    return items;
}

export function createData<T extends BaseAttribute>(
    o: Omit<T, keyof BaseAttribute>,
    options: { xid?: string; userSession?: UserSession; timeStamp?: Date } = {}
): T {
    const timestamp = options.timeStamp || new Date();
    const xid = options.xid || (options.timeStamp ? ulid(options.timeStamp.getTime()) : ulid());

    return Object.assign(
        {
            xid: xid,
            version: 1,
            createdAt: timestamp,
            updatedAt: timestamp,
            deletedAt: null,
            modifiedBy: getModifiedBy(options.userSession || DEFAULT_USER_SESSION_ANONYMUS),
            createdBy: getModifiedBy(options.userSession || DEFAULT_USER_SESSION_ANONYMUS),
        } as T,
        o
    );
}

export function updateData<T extends BaseAttribute>(
    currentValues: T,
    updatedValues: Partial<Omit<T, keyof BaseAttribute>>,
    options: { xid?: string; userSession?: UserSession; timeStamp?: Date; deletedAt?: Date } = {}
): Partial<T> {
    return Object.assign(updatedValues, {
        modifiedBy: getModifiedBy(options.userSession || DEFAULT_USER_SESSION_ANONYMUS),
        updatedAt: options.timeStamp || new Date(),
        version: currentValues.version + 1,
        deletedAt: options.deletedAt ? options.deletedAt : currentValues.deletedAt,
    } as T);
}

export function composeResult<K extends BaseAttribute, T extends BaseResult>(k: K, t: Omit<T, keyof BaseResult>): T {
    return Object.assign(
        {
            xid: k.xid,
            version: k.version,
            modifiedBy: typeof k.modifiedBy === "string" ? JSON.parse(k.modifiedBy) : k.modifiedBy,
            createdBy: typeof k.createdBy === "string" ? JSON.parse(k.createdBy) : k.createdBy,
            updatedAt: toUnixEpoch(k.updatedAt),
            createdAt: toUnixEpoch(k.createdAt),
        } as BaseResult,
        t
    ) as T;
}

export function isNeedUpdate<T extends BaseAttribute>(current: T, target: Partial<T>, ignoreKeys?: string[]): boolean {
    const keys = Object.keys(target) as Array<keyof T>;
    const baseIgnoreKeys = new Set([
        "id",
        "_id",
        "xid",
        "version",
        "createdAt",
        "updatedAt",
        "createdBy",
        "modifiedBy",
        "deletedAt",
        ...(ignoreKeys || []),
    ]);

    const compareKeys = keys.filter((k) => !baseIgnoreKeys.has(k as string));

    return compareKeys.some((key) => {
        // eslint-disable-next-line security/detect-object-injection
        const vTarget = target[key];
        // eslint-disable-next-line security/detect-object-injection
        const vCurrent = current[key];

        if (typeof vTarget !== typeof vCurrent) return true;

        if (typeof vTarget === "object" && vTarget !== null) {
            return JSON.stringify(vTarget) !== JSON.stringify(vCurrent);
        }

        return vTarget !== vCurrent;
    });
}

export function checkValue<T extends BaseAttribute>(payload: T | null | undefined): payload is T {
    if (!payload) {
        throw errorResponses.getError("E_FOUND_1");
    }

    if (payload.deletedAt) {
        throw errorResponses.getError("E_REQ_2");
    }

    return true;
}

export function composeAttribueResult<T extends BaseResult>(data: T, attr: string[]): T {
    if (!attr?.length) return data as T;

    return attr.reduce(
        (result, key) => {
            if (key in data) {
                // eslint-disable-next-line security/detect-object-injection
                result[key] = (data as Record<string, unknown>)[key];
            }
            return result;
        },
        {} as Record<string, unknown>
    ) as T;
}

export function parseChildrenAttribute(attr: string[], children: string): string[] {
    const searchStr = children + ":";
    const atr = attr.find((item) => item.startsWith(searchStr));

    if (!atr) {
        return [];
    }

    const childrenAttr = atr.slice(searchStr.length);
    attr.push(children);

    return childrenAttr.split(" ").filter(Boolean);
}
