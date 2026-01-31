import { BaseResult, BaseUpdateAttribute, ModifiedByWithReason } from "./common.dto";
import { CreateItemsDistribution, ItemsDistributionResult } from "./items-distribution.dto"; // Asumsi DTO item ada
import { WarehouseResult } from "./warehouse.dto";

export interface DistributionResult extends BaseResult {
    warehouseXid: string;
    targetWarehouseXid: string;
    requestType: string;
    information: string | null;
    accepted: ModifiedByWithReason | null;
    rejected: ModifiedByWithReason | null;
    warehouse?: WarehouseResult;
    targetWarehouse?: WarehouseResult;
    items?: ItemsDistributionResult[];
}

export interface CreateDistributionPayload {
    warehouseXid: string;
    targetWarehouseXid: string;
    requestType: string;
    information: string | null;
    items: CreateItemsDistribution[];
}

export interface UpdateDistributionPayload extends BaseUpdateAttribute {
    information: string | null;
    items: CreateItemsDistribution[];
}
