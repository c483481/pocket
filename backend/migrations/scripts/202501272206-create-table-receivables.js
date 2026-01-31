"use strict";

const { CommonColumn } = require("../columns");
const { id, version, createdAt, updatedAt, xid, modifiedBy, createdBy, deletedAt } = CommonColumn;
const name = "receivables";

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
            borrowerName: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            contactNumber: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            amount: {
                type: Sequelize.DECIMAL(15, 3),
                allowNull: false,
            },
            paidAmount: {
                type: Sequelize.DECIMAL(15, 3),
                allowNull: false,
            },
            dueDate: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            isPaid: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
            },
        });
    },

    async down(queryInterface, _Sequelize) {
        await queryInterface.dropTable(name);
    },
};
