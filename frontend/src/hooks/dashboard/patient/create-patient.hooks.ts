import { Identifier, IdentifierType } from "@/constants/identifier";
import { ListResult, SelectValueType } from "@/dto/common.dto";
import { EducationResult } from "@/dto/education.dto";
import { RegionResult } from "@/dto/region.dto";
import { RelationResult } from "@/dto/relation.dto";
import { TypeOfWorkResult } from "@/dto/type-of-work.dto";
import { useStorage } from "@/hooks/storage.hooks";
import { FileBuilder } from "@/service/builder/file/file.builder";
import { FormEvent, RefObject, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PaymentMethodFunctionRef } from "@/hooks/dashboard/payment-method/create-payment-method.hooks";
import { useMutation, useQuery, UseQueryResult } from "@tanstack/react-query";
import { PatientGender } from "@/constants/patient.constant";
import {
    EDUCATION_QUERY,
    REGION_QUERY,
    RELATION_QUERY,
    RELIGION_QUERY,
    STATUS_QUERY,
    TYPE_OF_WORK_QUERY,
} from "@/constants/query";
import { DefaultListPayload } from "@/constants/default";
import { callApiWithCache } from "@/service/api/general/cache.api";
import { getListEducationApi } from "@/service/api/patient/education.api";
import { getListRelationApi } from "@/service/api/patient/relation.api";
import { getListTypeOfWorkApi } from "@/service/api/patient/type-of-work.api";
import { LEVEL_REGION } from "@/constants/level-region";
import { getRegionCityApi, getRegionDistrictApi, getRegionVillageApi } from "@/service/api/patient/region.api";
import { StatusResult } from "@/dto/status.dto";
import { CreatePaymentMethodPayload } from "@/dto/payment-method.dto";
import { postCreatePaymentMethodApi } from "@/service/api/patient/payment-method.api";
import { toastError, toastSuccess } from "@/utils/toast";
import { getError } from "@/service/api/common.api";
import { CreateFileBuilder } from "@/service/builder/file/create.builder";
import { uploadSmallFilesApi } from "@/service/api/general/file.api";
import { CreatePatientPayload } from "@/dto/patient.dto";
import { postCreatePatientApi } from "@/service/api/patient/patients.api";
import { PatientBuilder } from "@/service/builder/patient/patient.builder";
import { getListStatusApi } from "@/service/api/patient/status.api";
import { validate } from "@/validates";
import { PatientValidator } from "@/validates/patient.validator";
import { SyncCheckFunction } from "fastest-validator";
import { PaymentMethodValidator } from "@/validates/payment-method.validator";
import { getListReligionApi } from "@/service/api/patient/religion.api";
import { ReligionResult } from "@/dto/religion.dto";

interface CreatePatientHooks {
    isLoading: boolean;
    education: EducationResult | null;
    typeOfWork: TypeOfWorkResult | null;
    relation: RelationResult | null;
    city: RegionResult | null;
    district: RegionResult | null;
    village: RegionResult | null;
    identifierType: SelectValueType<IdentifierType> | null;
    patientStatus: StatusResult | null;
    gender: string;
    religion: ReligionResult | null;
    bloodType: SelectValueType<string> | null;
    guarantorGender: string;
    setEducation: (payload: EducationResult | null) => void;
    setTypeOfWork: (payload: TypeOfWorkResult | null) => void;
    setRelation: (payload: RelationResult | null) => void;
    setCity: (payload: RegionResult | null) => void;
    setDistrict: (payload: RegionResult | null) => void;
    setVillage: (payload: RegionResult | null) => void;
    setIdentifierType: (payload: SelectValueType<IdentifierType> | null) => void;
    setPatientStatus: (payload: StatusResult | null) => void;
    setGender: (payload: string) => void;
    setGuarantorGender: (payload: string) => void;
    setReligion: (payload: ReligionResult | null) => void;
    setAllergiesMedicines: (payload: string[]) => void;
    setAllergiesFoods: (payload: string[]) => void;
    setBloodType: (value: SelectValueType<string> | null) => void;
    setIdentifierCardResource: (payload: FileBuilder | null) => void;
    setFamilyCardResource: (payload: FileBuilder | null) => void;
    setInsuranceCardResource: (payload: FileBuilder | null) => void;
    educationQuery: UseQueryResult<ListResult<EducationResult>, Error>;
    typeOfWorkQuery: UseQueryResult<ListResult<TypeOfWorkResult>, Error>;
    relationQuery: UseQueryResult<ListResult<RelationResult>, Error>;
    cityQuery: UseQueryResult<ListResult<RegionResult>, Error>;
    districtQuery: UseQueryResult<ListResult<RegionResult>, Error>;
    villageQuery: UseQueryResult<ListResult<RegionResult>, Error>;
    statusQuery: UseQueryResult<ListResult<StatusResult>, Error>;
    religionQuery: UseQueryResult<ListResult<ReligionResult>, Error>;
    identifierNumberRef: RefObject<HTMLInputElement>;
    identifierNameRef: RefObject<HTMLInputElement>;
    familyCardNumberRef: RefObject<HTMLInputElement>;
    birthPlaceRef: RefObject<HTMLInputElement>;
    birthDateRef: RefObject<HTMLInputElement>;
    addressRef: RefObject<HTMLInputElement>;
    phoneNumberRef: RefObject<HTMLInputElement>;
    languageRef: RefObject<HTMLInputElement>;
    sukuRef: RefObject<HTMLInputElement>;
    guarantorNameRef: RefObject<HTMLInputElement>;
    guarantorAddressRef: RefObject<HTMLInputElement>;
    guarantorPhoneNumberRef: RefObject<HTMLInputElement>;
    paymentMethodFunctionRef: RefObject<PaymentMethodFunctionRef>;
    formError: Record<string, string>;
    isValidKtpNumber: boolean;
    onSubmitted: (e: FormEvent<HTMLFormElement>) => void;
}

export function useCreatePatientHooks(): CreatePatientHooks {
    const navigate = useNavigate();

    const storage = useStorage();

    const [formError, setFormError] = useState<Record<string, string>>({});

    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [education, setEducation] = useState<EducationResult | null>(null);

    const [typeOfWork, setTypeOfWork] = useState<TypeOfWorkResult | null>(null);

    const [relation, setRelation] = useState<RelationResult | null>(null);

    const [city, setCity] = useState<RegionResult | null>(null);

    const [district, setDistrict] = useState<RegionResult | null>(null);

    const [village, setVillage] = useState<RegionResult | null>(null);

    const [identifierCardResource, setIdentifierCardResource] = useState<FileBuilder | null>(null);

    const [familyCardResource, setFamilyCardResource] = useState<FileBuilder | null>(null);

    const [insuranceCardResource, setInsuranceCardResource] = useState<FileBuilder | null>(null);

    const [identifierType, setIdentifierType] = useState<SelectValueType<IdentifierType> | null>({
        value: Identifier.UNKNOWN,
        label: "Lainnya",
    });

    const [isValidKtpNumber, setIsValidKtpNumber] = useState<boolean>(false);

    const [religion, setReligion] = useState<ReligionResult | null>(null);

    const [bloodType, setBloodType] = useState<SelectValueType<string> | null>({ value: "-", label: "-" });

    const [allergiesMedicines, setAllergiesMedicines] = useState<string[]>([]);

    const [allergiesFoods, setAllergiesFoods] = useState<string[]>([]);

    const [patientStatus, setPatientStatus] = useState<StatusResult | null>(null);

    const [gender, setGender] = useState<string>(PatientGender.MALE);

    const identifierNumberRef = useRef<HTMLInputElement>(null);

    const identifierNameRef = useRef<HTMLInputElement>(null);

    const familyCardNumberRef = useRef<HTMLInputElement>(null);

    const birthPlaceRef = useRef<HTMLInputElement>(null);

    const birthDateRef = useRef<HTMLInputElement>(null);

    const addressRef = useRef<HTMLInputElement>(null);

    const phoneNumberRef = useRef<HTMLInputElement>(null);

    const languageRef = useRef<HTMLInputElement>(null);

    const sukuRef = useRef<HTMLInputElement>(null);

    const guarantorNameRef = useRef<HTMLInputElement>(null);

    const guarantorAddressRef = useRef<HTMLInputElement>(null);

    const guarantorPhoneNumberRef = useRef<HTMLInputElement>(null);

    const [guarantorGender, setGuarantorGender] = useState<string>(PatientGender.MALE);

    const paymentMethodFunctionRef = useRef<PaymentMethodFunctionRef>(null);

    const paymentBuilderRef = useRef<CreatePaymentMethodPayload | null>(null);

    useEffect(() => {
        const intervalId = setInterval(() => {
            if (identifierType?.value === Identifier.KTP) {
                setIsValidKtpNumber(identifierNumberRef.current?.value?.length === 16);
            }
        }, 1000);

        return () => {
            clearInterval(intervalId);
        };
    }, [identifierType]);

    const educationQuery = useQuery({
        queryKey: [EDUCATION_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${EDUCATION_QUERY}-showAll`, storage, () =>
                getListEducationApi({ ...DefaultListPayload, showAll: true })
            ),
        staleTime: Infinity,
    });

    const relationQuery = useQuery({
        queryKey: [RELATION_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${RELATION_QUERY}-showAll`, storage, () =>
                getListRelationApi({ ...DefaultListPayload, showAll: true })
            ),
        staleTime: Infinity,
    });

    const typeOfWorkQuery = useQuery({
        queryKey: [TYPE_OF_WORK_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${TYPE_OF_WORK_QUERY}-showAll`, storage, () =>
                getListTypeOfWorkApi({ ...DefaultListPayload, showAll: true })
            ),
        staleTime: Infinity,
    });

    const cityQuery = useQuery({
        queryKey: [REGION_QUERY, LEVEL_REGION.CITY],
        queryFn: () => callApiWithCache(`${REGION_QUERY}-${LEVEL_REGION.CITY}`, storage, getRegionCityApi),
        staleTime: Infinity,
    });

    const districtQuery = useQuery({
        queryKey: [REGION_QUERY, LEVEL_REGION.DISTRICT, city],
        queryFn: async () => {
            if (!city) {
                return { items: [], count: 0 } as ListResult<RegionResult>;
            }

            return callApiWithCache(`${REGION_QUERY}-${LEVEL_REGION.DISTRICT}-${city.id}`, storage, () =>
                getRegionDistrictApi(city.id)
            );
        },
        staleTime: Infinity,
    });

    const villageQuery = useQuery({
        queryKey: [REGION_QUERY, LEVEL_REGION.VILLAGE, district],
        queryFn: async () => {
            if (!district) {
                return { items: [], count: 0 } as ListResult<RegionResult>;
            }

            return callApiWithCache(`${REGION_QUERY}-${LEVEL_REGION.VILLAGE}-${district.id}`, storage, () =>
                getRegionVillageApi(district.id)
            );
        },
        staleTime: Infinity,
    });

    const statusQuery = useQuery({
        queryKey: [STATUS_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${STATUS_QUERY}-showAll`, storage, () =>
                getListStatusApi({ ...DefaultListPayload, showAll: true })
            ),
    });

    const religionQuery = useQuery({
        queryKey: [RELIGION_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${RELIGION_QUERY}-showAll`, storage, () =>
                getListReligionApi({ ...DefaultListPayload, showAll: true })
            ),
    });

    const createPaymentMethodMutation = useMutation({
        mutationFn: (payload: CreatePaymentMethodPayload) => postCreatePaymentMethodApi(payload),
        onSuccess: () => {
            toastSuccess("success menambah metode pembayaran pasien");
        },
        onError: (error) => {
            toastError(getError(error));
        },
    });

    const uploadFilesMutation = useMutation({
        mutationFn: (payload: CreateFileBuilder[]) => uploadSmallFilesApi(payload),
        onSuccess: () => {
            toastSuccess("success upload file");
        },
        onError: (error) => {
            toastError(getError(error));
        },
    });

    const pushFiles = (xid: string | null, file: FileBuilder | null, arr: CreateFileBuilder[]) => {
        if (!file || !xid) return;

        arr.push(new CreateFileBuilder(file, xid));
    };

    const createPatientMutation = useMutation({
        mutationFn: (payload: CreatePatientPayload) => {
            if (!paymentBuilderRef.current) {
                return Promise.reject(new Error("Metode pembayaran belum diisi"));
            }
            setIsLoading(true);
            return postCreatePatientApi(payload);
        },
        onSuccess: (result: PatientBuilder) => {
            toastSuccess("Berhasil menambahkan pasien");
            if (paymentBuilderRef.current) {
                paymentBuilderRef.current.patientXid = result.getXid();
                createPaymentMethodMutation.mutate(paymentBuilderRef.current);
            }

            const files: CreateFileBuilder[] = [];

            pushFiles(result.getIdentifierCardRecource(), identifierCardResource, files);
            pushFiles(result.getFamilyCardRecource(), familyCardResource, files);
            pushFiles(result.getInsuranceCardRecource(), insuranceCardResource, files);

            if (files.length > 0) {
                uploadFilesMutation.mutate(files);
            }

            navigate(result.getToDetailPatient());
        },
        onError: (error) => {
            setIsLoading(false);
            toastError(getError(error));
        },
    });

    useEffect(() => {
        setDistrict(null);
    }, [city]);

    useEffect(() => {
        setVillage(null);
    }, [district]);

    const onSubmitted = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!paymentMethodFunctionRef.current) {
            return;
        }

        const paymentMethodInformation = paymentMethodFunctionRef.current.getPaymentMethodInformation();

        if (!paymentMethodInformation) {
            return;
        }

        const payload: Partial<CreatePatientPayload> = {
            name: identifierNameRef.current?.value,
            identifierType: identifierType?.value,
            identifierNumber: identifierNumberRef.current?.value,
            familyCardNumber: familyCardNumberRef.current?.value,
            isMale: gender === PatientGender.MALE,
            statusPatient: patientStatus?.name,
            phoneNumber: phoneNumberRef.current?.value,
            placeOfBirth: birthPlaceRef.current?.value,
            address: addressRef.current?.value,
            province: city?.parentName,
            city: city?.name,
            district: district?.name,
            village: village?.name,
            birthDate: birthDateRef.current?.value,
            typeOfWork: typeOfWork?.name,
            religion: religion?.name,
            education: education?.name,
            language: languageRef.current?.value,
            suku: sukuRef.current?.value,
            allergiesFood: allergiesFoods,
            allergiesMedicine: allergiesMedicines,
            bloodType: bloodType?.value,
            guarantorName: guarantorNameRef.current?.value,
            guarantorRelation: relation?.name,
            guarantorPhone: guarantorPhoneNumberRef.current?.value,
            guarantorIsMale: guarantorGender === PatientGender.MALE,
            guarantorAddress: guarantorAddressRef.current?.value,
            familyCardRecource: familyCardResource ? familyCardResource.getName() : null,
            insuranceCardRecource: insuranceCardResource ? insuranceCardResource.getName() : null,
            identifierCardRecource: identifierCardResource ? identifierCardResource.getName() : null,
        };

        const paymentMethodPayload: Partial<CreatePaymentMethodPayload> = {
            classesXid: paymentMethodInformation.class?.xid,
            insuranceXid: paymentMethodInformation.insurance?.xid,
            insuranceNumber: paymentMethodInformation.insuranceNumber,
        };

        const errors = validate(PatientValidator.CreatePatientPayload as SyncCheckFunction, payload);

        const errorsPaymentMethod = validate(
            PaymentMethodValidator.CreatePaymentMethodPayload as SyncCheckFunction,
            paymentMethodPayload
        );

        if (errors || errorsPaymentMethod) {
            const mergeErrors = { ...errors, ...errorsPaymentMethod };
            setFormError(mergeErrors);
            return;
        }

        paymentBuilderRef.current = paymentMethodPayload as CreatePaymentMethodPayload;

        setFormError({});

        createPatientMutation.mutate(payload as CreatePatientPayload);
    };

    return {
        education,
        typeOfWork,
        relation,
        city,
        district,
        village,
        identifierType,
        patientStatus,
        gender,
        guarantorGender,
        religion,
        bloodType,
        setEducation,
        setRelation,
        setTypeOfWork,
        setCity,
        setDistrict,
        setVillage,
        setIdentifierType,
        setPatientStatus,
        setGuarantorGender,
        setGender,
        setReligion,
        setAllergiesFoods,
        setAllergiesMedicines,
        setBloodType,
        setIdentifierCardResource,
        setFamilyCardResource,
        setInsuranceCardResource,
        educationQuery,
        relationQuery,
        typeOfWorkQuery,
        cityQuery,
        districtQuery,
        villageQuery,
        statusQuery,
        religionQuery,
        identifierNumberRef,
        identifierNameRef,
        familyCardNumberRef,
        birthDateRef,
        birthPlaceRef,
        addressRef,
        phoneNumberRef,
        languageRef,
        sukuRef,
        guarantorNameRef,
        guarantorAddressRef,
        guarantorPhoneNumberRef,
        paymentMethodFunctionRef,
        formError,
        isLoading,
        isValidKtpNumber,
        onSubmitted,
    };
}
