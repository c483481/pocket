const { DataTypes } = require("sequelize");
const { Constants } = require("./constants");

const Columns = {};

const id = {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
};

const createdAt = {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Constants.DEFAULT_TIMESTAMP,
};

const updatedAt = {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Constants.DEFAULT_TIMESTAMP,
};

const version = {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: Constants.DEFAULT_VERSION,
    validate: {
        min: Constants.DEFAULT_VERSION,
    },
};

const xid = {
    type: DataTypes.STRING(26),
    allowNull: false,
    unique: true,
    validate: {
        len: [26, 26],
    },
};

const modifiedBy = {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: Constants.DEFAULT_MODIFIED_BY,
};

const deletedAt = {
    type: DataTypes.DATE,
    allowNull: true,
};

const createdBy = {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: Constants.DEFAULT_MODIFIED_BY,
};

Columns.CommonColumn = {
    id,
    createdAt,
    updatedAt,
    version,
    xid,
    modifiedBy,
    deletedAt,
    createdBy,
};

module.exports = Columns;
