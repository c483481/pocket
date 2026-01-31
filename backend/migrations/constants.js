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

const ControlStatus = {
    ACTIVE: "ACTIVE",
    INACTIVE: "INACTIVE",
    PENDING: "PENDING",
};

const Role = {
    ADMIN: "ADMIN",
    USER: "USER",
};

const RegionLevel = {
    PROVINCE: "province",
    CITY: "city",
    DISTRICT: "district",
    VILLAGE: "village",
};

const MimeType = {
    JPEG: "jpeg",
    PNG: "png",
    JPG: "jpg",
    PDF: "pdf",
};

const IdentifierType = {
    KTP: "KTP",
    KIA: "KIA",
    KP: "KP",
    SIM: "SIM",
    JAMSOTEK: "JAMSOTEK",
    PASSPORT: "PASSPORT",
    KTP_WNA: "KTP WNA",
    UNKNOWN: "UNKNOWN",
};

const PaymentType = {
    CASH: "cash",
    INSURANCE: "insurance",
    BPJS: "bpjs",
    KEMENKES: "kemenkes",
};

const ScheduleDate = {
    MONDAY: "1",
    TUESDAY: "2",
    WEDNESDAY: "3",
    THURSDAY: "4",
    FRIDAY: "5",
    SATURDAY: "6",
    SUNDAY: "7",
};

const CpptType = {
    CPPT: "cppt",
    RAPT: "rapt",
};

const CpptUnit = {
    DOKTER: "dokter",
    PERAWAT: "perawat",
    GIZI: "gizi",
};

const ItemType = {
    OBAT: "obat",
    ALKES: "alkes",
    MATKES: "matkes",
    UMUM: "umum",
    IMPLAN: "implan",
};

const ItemUnit = {
    PCS: "pcs",
    AMPUL: "ampul",
    BAG: "bag",
    BKS: "bks",
    BOTOL: "botol",
    DOS: "dos",
    GALON: "galon",
    GELAS: "gelas",
    KALENG: "kaleng",
    MG: "mg",
    ML: "ml",
    GRAM: "gram",
    LEMBAR: "lembar",
    KAPSUL: "kapsul",
    VIAL: "vial",
    TABLET: "tablet",
    ROLL: "roll",
    PACK: "pack",
    SYRINGE: "syringe",
    TUBE: "tube",
    BOX: "box",
};

const BPJS_INSURANCE_TYPE = "BPJS";
const BPJS_INSURANCE = "BPJS / JKN";

const DiagnosisType = {
    PRIMARY: "primary",
    SECONDARY: "secondary",
    COMPLICATIONS: "complications",
};

const ColabolatorType = {
    DPJP: "DPJP",
    DPJP_UTAMA: "DPJP UTAMA",
    USER: "USER",
};

const PurchaseType = {
    MEDICAL: "med",
    LOGISTIC: "logistic",
    PSIKOTROPIKA: "psikotropika",
    NARKOTIKA: "narkotika",
    LAB: "lab",
    OOT: "oot",
    PREKUSOR: "prekursor",
};

const TYPE_TAX_DISCOUNT = {
    PERCENTAGE: "percentage",
    AMOUNT: "amount",
};

const PROCUREMENT_TYPE = {
    procurment: "procurement",
    grant: "grant",
};

const DOCUMENT_TYPE = {
    PHYSICAL_DOCUMENT: "physical_document",
    PKS: "pks",
    AGREEMENT: "agreement",
    OTHER: "other",
};

const DOCUMENT_AUTHENTICATION = {
    COPY: "copy",
    ORIGINAL: "original",
    PRINT: "print",
    OTHER: "other",
};

module.exports = {
    Constants,
    ControlStatus,
    Role,
    RegionLevel,
    MimeType,
    IdentifierType,
    PaymentType,
    ScheduleDate,
    CpptType,
    CpptUnit,
    ItemType,
    ItemUnit,
    BPJS_INSURANCE_TYPE,
    BPJS_INSURANCE,
    DiagnosisType,
    ColabolatorType,
    PurchaseType,
    TYPE_TAX_DISCOUNT,
    PROCUREMENT_TYPE,
    DOCUMENT_TYPE,
    DOCUMENT_AUTHENTICATION,
};
