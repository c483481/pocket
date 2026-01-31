import { DataTypes } from "sequelize";

export const DEFAULT_TIMESTAMP = "2000-01-01 00:00:00";
export const DEFAULT_JSON = JSON.stringify({
    xid: "SERVER",
    username: "SERVER",
    ip: "127.0.0.1",
});
export const DEFAULT_VERSION = 1;

const id = {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
};

const version = {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: DEFAULT_VERSION,
};

const createdAt = {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DEFAULT_TIMESTAMP,
};

const updatedAt = {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DEFAULT_TIMESTAMP,
};

const modifiedBy = {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: DEFAULT_JSON,
};

const xid = {
    type: DataTypes.STRING(26),
    unique: true,
    allowNull: false,
};

const deletedAt = {
    type: DataTypes.DATE,
    allowNull: true,
};

const createdBy = {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: DEFAULT_JSON,
};

export const CommonColumn = {
    id,
    version,
    createdAt,
    updatedAt,
    modifiedBy,
    xid,
    deletedAt,
    createdBy,
};
