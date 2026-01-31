"use strict";

const { Constants } = require("../constants");
const { CommonColumn } = require("../columns");
const { id, version, createdAt, updatedAt, xid, modifiedBy, createdBy, deletedAt } = CommonColumn;
const name = "users";
const bcrypt = require("bcrypt");
const { ulid } = require("ulidx");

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
            username: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            email: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            password: {
                type: Sequelize.STRING,
                allowNull: false,
            },
        });

        await queryInterface.addIndex(name, ["username"], {
            unique: true,
            where: {
                deletedAt: null,
            },
            name: "users_username_unique_not_deleted",
        });

        await queryInterface.bulkInsert(name, [
            {
                xid: ulid(),
                version: 1,
                createdBy: Constants.DEFAULT_MODIFIED_BY,
                modifiedBy: Constants.DEFAULT_MODIFIED_BY,
                createdAt: new Date(),
                updatedAt: new Date(),
                deletedAt: null,
                name: "Charles W. Kojansow",
                email: "charleskojansow@gmail.com",
                username: "char",
                password: bcrypt.hashSync("123456", 10),
            },
        ]);
    },

    async down(queryInterface, _Sequelize) {
        await queryInterface.dropTable(name);
    },
};
