"use strict";

const Constants = {
    SALT_ROUNDS: 10,
    DEFAULT_TIMESTAMP: "2000-01-01 00:00:00",
    DEFAULT_JSON: "{}",
    DEFAULT_JSON_MYSQL: "JSON_OBJECT()",
    DEFAULT_VERSION: 1,
    DEFAULT_MODIFIED_BY: JSON.stringify({
        xid: "SERVER",
        username: "SERVER",
        ip: "127.0.0.1",
    }),
};

const MimeType = {
    JPEG: "jpeg",
    PNG: "png",
    JPG: "jpg",
    PDF: "pdf",
};

module.exports = {
    Constants,
    MimeType,
};
