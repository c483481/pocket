"use strict";

const { CommonColumn } = require("../columns");
const { id, version, createdAt, updatedAt, xid, modifiedBy, createdBy, deletedAt } = CommonColumn;
const name = "invesments";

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
                type: Sequelize.STRING,
                allowNull: false,
            },
            amount: {
                type: Sequelize.DECIMAL(15, 3),
                allowNull: false,
            },
            currentAmount: {
                type: Sequelize.DECIMAL(15, 3),
                allowNull: false,
            },
            startDate: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            maturityDate: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            isActive: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
            },
        });
    },

    async down(queryInterface, _Sequelize) {
        await queryInterface.dropTable(name);
    },
};
