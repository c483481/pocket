const mongoose = require("mongoose");

async function getConnection() {
    await mongoose.connect(process.env.MONGO_URI, {
        auth: {
            username: process.env.MONGO_USERNAME,
            password: process.env.MONGO_PASS,
        },
        authSource: process.env.MONGO_AUTH_SOURCE || "admin",
    });

    return mongoose.connection;
}

module.exports = {
    getConnection,
};
