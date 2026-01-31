import { PatientResult } from "@/dto/patient.dto.ts";
import { PatientGender } from "@/constants/patient.constant.ts";
import { calculateYearsFromEpoch, formatEpoch } from "@/utils/time.ts";

export class PatientBuilder {
    private readonly patient!: PatientResult;
    constructor(patient: PatientResult) {
        this.patient = patient;
    }

    getXid = (): string => {
        return this.patient.xid;
    };

    getToDetailPatient = (): string => {
        return `/dashboard/patient/${this.patient.xid}`;
    };

    getToEditPatient = (): string => {
        return `/dashboard/patient/${this.patient.xid}/edit`;
    };

    getToRegisterService = (): string => {
        return `/dashboard/patient/${this.patient.xid}/register-service`;
    };

    goToHistoryPatient = (): string => {
        return `/dashboard/patient/${this.patient.xid}/history`;
    };

    goToRequestReferencePatient = (): string => {
        return `/dashboard/patient/${this.patient.xid}/request-reference`;
    };

    goToMedicalRecordPatient = (): string => {
        return `/dashboard/patient/${this.patient.xid}/medical-record`;
    };

    goToGeneralConsentPatient = (): string => {
        return `/dashboard/patient/${this.patient.xid}/general-consent`;
    };

    goToAddPaymentMethod = (): string => {
        return `/dashboard/patient/${this.patient.xid}/payment-method/add`;
    };

    getNameValue = () => {
        return this.patient.name;
    };

    getName = () => {
        return `${this.patient.title} ${this.patient.name}`;
    };

    getGenderAndAge = (): string => {
        return `${this.getGender()}, ${this.getAge()} Tahun`;
    };

    getRM = (): number => {
        return this.patient.noRm;
    };

    getRMNumber = () => {
        const str = this.patient.noRm.toString();

        const paddedStr = str.padStart(10, "0");

        const parts = [
            paddedStr.slice(0, 2),
            paddedStr.slice(2, 4),
            paddedStr.slice(4, 6),
            paddedStr.slice(6, 8),
            paddedStr.slice(8, 10),
        ];

        return parts.join("-");
    };

    getPaymentTag = () => {
        return this.patient.tagPaymentMethod;
    };

    isMale = () => {
        return this.patient.isMale;
    };

    getGender = () => {
        return this.patient.isMale ? "Laki - Laki" : "Perempuan";
    };

    getGenderValue = () => {
        return this.patient.isMale ? PatientGender.MALE : PatientGender.FEMALE;
    };

    getAge = (): number => {
        return calculateYearsFromEpoch(this.patient.birthDate);
    };

    getBirthDate = (): string => {
        return formatEpoch(this.patient.birthDate, "dd-MM-yyyy", "Asia/Makassar");
    };

    getIdentifierNumber = (): string | null => {
        return this.patient.identifierNumber;
    };

    getIdentifierType = (): string => {
        return this.patient.identifierType;
    };

    getIdentifier = (): string => {
        return `${this.patient.identifierType} - ${this.patient.identifierNumber}`;
    };

    getKKNumber = (): string | null => {
        return this.patient.familyCardNumber ? this.patient.familyCardNumber.toString() : null;
    };

    getTypeOfWork = (): string => {
        return this.patient.typeOfWork;
    };

    getReligionValue = (): string => {
        return this.patient.religion;
    };

    getReligion = (): string => {
        return this.patient.religion
            .toLowerCase()
            .split(" ")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };

    getReligionPatient = (): string => {
        return this.patient.religion;
    };

    getEducation = (): string => {
        return this.patient.education;
    };

    getBirthInformation = (): string => {
        return `${this.patient.placeOfBirth}, ${formatEpoch(this.patient.birthDate, "d MMMM yyyy").toLocaleString()}`;
    };

    getBirthDay = (): string => {
        return formatEpoch(this.patient.birthDate, "dd-MM-yyyy");
    };

    getBirthPlace = (): string => {
        return this.patient.placeOfBirth;
    };

    getStatusPatient = (): string => {
        return this.patient.statusPatient;
    };

    getPhoneInformation = (): string => {
        return this.patient.phoneNumber;
    };

    getAddress = (): string => {
        return this.patient.address;
    };

    getProvince = (): string => {
        return this.patient.province;
    };

    getCity = (): string => {
        return this.patient.city;
    };

    getSubDistrict = (): string => {
        return this.patient.district;
    };

    getVillage = (): string => {
        return this.patient.village;
    };

    getAddressInformation = (): string => {
        return `${this.patient.address}, ${this.patient.village}, ${this.patient.district}, ${this.patient.city}, ${this.patient.province}`;
    };

    getLanguage = (): string => {
        return this.patient.language;
    };

    getSuku = (): string => {
        return this.patient.suku;
    };

    getAllergiesMedicine = (): string => {
        return this.patient.allergiesMedicine.length
            ? this.patient.allergiesMedicine.join(", ")
            : "Tidak memiliki Alergi";
    };

    getAllergiesFoodArr = (): string[] => {
        return this.patient.allergiesFood;
    };

    getAllergiesMedicineArr = (): string[] => {
        return this.patient.allergiesMedicine;
    };

    getAllergiesFood = (): string => {
        return this.patient.allergiesFood.length ? this.patient.allergiesFood.join(", ") : "Tidak memiliki Alergi";
    };

    getBloodType = (): string => {
        return this.patient.bloodType;
    };

    getGuarantorName = (): string => {
        return this.patient.guarantorName;
    };

    getGuarantorRelation = (): string => {
        return this.patient.guarantorRelation
            .split(" ")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };

    getRelation = (): string => {
        return this.patient.guarantorRelation;
    };

    getGuarantorRelationValue = (): string => {
        return this.patient.guarantorRelation;
    };

    getGuarantorAddress = (): string => {
        return this.patient.guarantorAddress;
    };

    getGuarantorPhoneNumber = (): string => {
        return this.patient.guarantorPhone;
    };

    getGuarantorGender = (): string => {
        return this.patient.guarantorIsMale ? "Laki - laki" : "Perempuan";
    };

    getGuarantorGenderValue = (): string => {
        return this.patient.guarantorIsMale ? PatientGender.MALE : PatientGender.FEMALE;
    };

    getVersion = (): number => {
        return this.patient.version;
    };

    getIdentifierCardRecource = (): string | null => {
        return this.patient.identifierCardRecource;
    };

    getFamilyCardRecource = (): string | null => {
        return this.patient.familyCardRecource;
    };

    getInsuranceCardRecource = (): string | null => {
        return this.patient.insuranceCardRecource;
    };
}
