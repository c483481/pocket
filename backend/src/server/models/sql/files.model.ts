import { DataTypes, Model, Sequelize } from "sequelize";
import { BaseSequelizeAttribute, optionalSequelize } from "./common.model";
import { ModifiedBy } from "../../../module/dto.module";
import { CommonColumn } from "../../../constants/sequelize";
import { MIME_TYPE } from "../../../constants/file";

const { id, xid, version, createdBy, modifiedBy, updatedAt, createdAt, deletedAt } = CommonColumn;

export interface FilesAttribute extends BaseSequelizeAttribute {
    name: string;
    mimeType: string;
    path: string;
    isUploaded: boolean;
    size: number;
}

export type FilesCreationAttribute = Omit<FilesAttribute, optionalSequelize>;

export class Files extends Model<FilesAttribute, FilesCreationAttribute> implements FilesAttribute {
    id!: number;
    xid!: string;
    version!: number;
    createdBy!: ModifiedBy;
    modifiedBy!: ModifiedBy;
    updatedAt!: Date;
    deletedAt!: Date | null;
    createdAt!: Date;

    name!: string;
    mimeType!: string;
    path!: string;
    isUploaded!: boolean;
    size!: number;

    static initModels(sequelize: Sequelize): typeof Files {
        return Files.init(
            {
                id,
                xid,
                version,
                createdBy,
                modifiedBy,
                updatedAt,
                createdAt,
                deletedAt,
                size: {
                    type: DataTypes.BIGINT,
                    allowNull: false,
                },
                name: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                mimeType: {
                    type: DataTypes.ENUM,
                    allowNull: false,
                    values: Object.values(MIME_TYPE),
                },
                path: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                isUploaded: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
            },
            {
                sequelize,
                schema: "public",
                tableName: "files",
                timestamps: false,
            }
        );
    }
}
