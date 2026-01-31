"use strict";

const { CommonColumn } = require("../columns");
const { id, version, createdAt, updatedAt, xid, modifiedBy, createdBy, deletedAt } = CommonColumn;
const name = "accounts";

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
            name: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            accountNumber: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            balance: {
                type: Sequelize.DECIMAL(15, 3),
                allowNull: false,
            },
        });
    },

    async down(queryInterface, _Sequelize) {
        await queryInterface.dropTable(name);
    },
};
