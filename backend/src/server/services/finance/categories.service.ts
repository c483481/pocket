import { AppRepositoryMap, CategoriesRepository } from "../../../contract/repository.contract";
import { GetDetail_Payload, List_Payload, ListResult } from "../../../module/dto.module";
import { errorResponses } from "../../../response";
import { checkValue, composeList, composeResult, createData, updateData } from "../../../utils/helper.utils";
import { CategoriesResult, CreateCategoriesPayload, UpdateCategoriesPayload } from "../../dto/finance/categories.dto";
import { CategoriesAttribute, CategoriesCreationAttribute } from "../../models/sql/categories.model";
import { BaseService } from "../base.service";

export class Categories extends BaseService {
    private categoriesRepo!: CategoriesRepository;

    init(repository: AppRepositoryMap): void {
        this.categoriesRepo = repository.categories;
    }

    create = async (payload: CreateCategoriesPayload): Promise<CategoriesResult> => {
        const { name, type, userSession } = payload;

        const createdValues = createData<CategoriesCreationAttribute>(
            {
                name,
                type,
            },
            { userSession }
        );

        const result = await this.categoriesRepo.insert(createdValues);

        return composeCategories(result);
    };

    update = async (payload: UpdateCategoriesPayload): Promise<CategoriesResult> => {
        const { xid, type, userSession, name, version } = payload;

        const result = await this.categoriesRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        const updatedValues = updateData<CategoriesAttribute>(result, { name, type }, { userSession });

        const count = await this.categoriesRepo.update(result.id, updatedValues, version);

        if (!count) {
            throw errorResponses.getError("E_VER_1");
        }

        Object.assign(result, updatedValues);

        return composeCategories(result);
    };

    delete = async (payload: GetDetail_Payload): Promise<void> => {
        const { xid, userSession } = payload;

        const result = await this.categoriesRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        const updatedValues = updateData<CategoriesAttribute>(result, {}, { userSession, deletedAt: new Date() });

        const count = await this.categoriesRepo.update(result.id, updatedValues, result.version);

        if (!count) {
            throw errorResponses.getError("E_VER_1");
        }
    };

    getList = async (payload: List_Payload): Promise<ListResult<CategoriesResult>> => {
        const result = await this.categoriesRepo.findList(payload);

        const items = composeList(result.rows, composeCategories);

        return {
            items,
            count: result.count,
        };
    };

    getDetail = async (payload: GetDetail_Payload): Promise<CategoriesResult> => {
        const { xid } = payload;

        const result = await this.categoriesRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        return composeCategories(result);
    };
}

export function composeCategories(row: CategoriesAttribute): CategoriesResult {
    return composeResult(row, {
        name: row.name,
        type: row.type,
    });
}
