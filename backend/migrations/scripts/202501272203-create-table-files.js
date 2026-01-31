"use strict";

const { CommonColumn } = require("../columns");
const { MimeType } = require("../constants");
const { id, version, createdAt, updatedAt, xid, modifiedBy, createdBy, deletedAt } = CommonColumn;
const name = "files";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(name, {
            id,
            xid,
            version,
            createdBy,
            modifiedBy,
            createdAt,
            updatedAt,
            deletedAt,
            size: {
                type: Sequelize.BIGINT,
                allowNull: false,
            },
            name: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            mimeType: {
                type: Sequelize.ENUM,
                allowNull: false,
                values: Object.values(MimeType),
            },
            path: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            isUploaded: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
        });

        await queryInterface.addIndex(name, ["xid"], {
            name: "files_xid_hash_idx",
            using: "HASH",
        });
    },

    async down(queryInterface, _Sequelize) {
        await queryInterface.dropTable(name);
    },
};
