import { DataTypes, Model, Sequelize } from "sequelize";
import { BaseSequelizeAttribute, optionalSequelize } from "./common.model";
import { ModifiedBy } from "../../../module/dto.module";
import { CommonColumn } from "../../../constants/sequelize";

const { id, xid, version, createdBy, modifiedBy, updatedAt, createdAt, deletedAt } = CommonColumn;

export interface InvesmentsAttribute extends BaseSequelizeAttribute {
    name: string;
    amount: number;
    currentAmount: number;
    startDate: Date;
    maturityDate: Date | null;
    isActive: boolean;
}

export type InvesmentsCreationAttribute = Omit<InvesmentsAttribute, optionalSequelize>;

export class Invesments extends Model<InvesmentsAttribute, InvesmentsCreationAttribute> implements InvesmentsAttribute {
    id!: number;
    xid!: string;
    version!: number;
    createdBy!: ModifiedBy;
    modifiedBy!: ModifiedBy;
    updatedAt!: Date;
    deletedAt!: Date | null;
    createdAt!: Date;

    name!: string;
    amount!: number;
    currentAmount!: number;
    startDate!: Date;
    maturityDate!: Date | null;
    isActive!: boolean;

    static initModels(sequelize: Sequelize): typeof Invesments {
        return Invesments.init(
            {
                id,
                xid,
                version,
                createdBy,
                modifiedBy,
                updatedAt,
                createdAt,
                deletedAt,
                name: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                amount: {
                    type: DataTypes.DECIMAL(15, 4),
                    allowNull: false,
                },
                currentAmount: {
                    type: DataTypes.DECIMAL(15, 4),
                    allowNull: false,
                },
                startDate: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                maturityDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                isActive: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                },
            },
            {
                sequelize,
                schema: "public",
                tableName: "invesments",
                timestamps: false,
            }
        );
    }
}
