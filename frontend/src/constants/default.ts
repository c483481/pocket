import { BaseResult, ListPayload, ModifiedBy } from "@/dto/common.dto";
import { toEpoch } from "@/utils/time";
import { ulid } from "ulidx";

export const DefaultListPayload: ListPayload = {
    skip: 0,
    limit: 10,
    showAll: false,
    sortBy: "createdAt-desc",
    filters: {},
} as const;

export const DefaultModifiedBy: ModifiedBy = {
    xid: ulid(),
    username: "BROWSER",
    ip: "127.0.0.1",
};

export const DefaultAttribute: BaseResult = {
    xid: ulid(),
    createdAt: toEpoch(new Date()),
    updatedAt: toEpoch(new Date()),
    createdBy: DefaultModifiedBy,
    modifiedBy: DefaultModifiedBy,
    version: 1,
};
