import { DataTypes, Model, Sequelize } from "sequelize";
import { BaseSequelizeAttribute, optionalSequelize } from "./common.model";
import { ModifiedBy } from "../../../module/dto.module";
import { CommonColumn } from "../../../constants/sequelize";

const { id, xid, version, createdBy, modifiedBy, updatedAt, createdAt, deletedAt } = CommonColumn;

export interface ReceivablesAttribute extends BaseSequelizeAttribute {
    borrowerName: string;
    contactNumber: string;
    amount: number;
    paidAmount: number;
    dueDate: Date;
    isPaid: boolean;
}

export type ReceivablesCreationAttribute = Omit<ReceivablesAttribute, optionalSequelize>;

export class Receivables
    extends Model<ReceivablesAttribute, ReceivablesCreationAttribute>
    implements ReceivablesAttribute
{
    id!: number;
    xid!: string;
    version!: number;
    createdBy!: ModifiedBy;
    modifiedBy!: ModifiedBy;
    updatedAt!: Date;
    deletedAt!: Date | null;
    createdAt!: Date;

    borrowerName!: string;
    contactNumber!: string;
    amount!: number;
    paidAmount!: number;
    dueDate!: Date;
    isPaid!: boolean;

    static initModels(sequelize: Sequelize): typeof Receivables {
        return Receivables.init(
            {
                id,
                xid,
                version,
                createdBy,
                modifiedBy,
                updatedAt,
                createdAt,
                deletedAt,
                borrowerName: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                contactNumber: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                amount: {
                    type: DataTypes.DECIMAL(15, 3),
                    allowNull: false,
                },
                paidAmount: {
                    type: DataTypes.DECIMAL(15, 3),
                    allowNull: false,
                },
                dueDate: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                isPaid: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                },
            },
            {
                sequelize,
                schema: "public",
                tableName: "receivables",
                timestamps: false,
            }
        );
    }
}
