import { DefaultAttribute, DefaultListPayload } from "@/constants/default.ts";
import { Identifier, IdentifierType } from "@/constants/identifier";
import { LEVEL_REGION } from "@/constants/level-region.ts";
import { PatientBloodTypeSelect, PatientGender, PatientIdentifierType } from "@/constants/patient.constant.ts";
import {
    EDUCATION_QUERY,
    PATIENT_DETAIL_QUERY,
    REGION_QUERY,
    RELATION_QUERY,
    RELIGION_QUERY,
    STATUS_QUERY,
    TYPE_OF_WORK_QUERY,
} from "@/constants/query.ts";
import { ListResult, SelectValueType } from "@/dto/common.dto.ts";
import { EducationResult } from "@/dto/education.dto.ts";
import { UpdatePatientPayload } from "@/dto/patient.dto";
import { RegionResult } from "@/dto/region.dto.ts";
import { RelationResult } from "@/dto/relation.dto.ts";
import { ReligionResult } from "@/dto/religion.dto";
import { StatusResult } from "@/dto/status.dto";
import { TypeOfWorkResult } from "@/dto/type-of-work.dto.ts";
import { useStorage } from "@/hooks/storage.hooks";
import { callApiWithCache } from "@/service/api/general/cache.api";
import { getError } from "@/service/api/common.api";
import { getListEducationApi } from "@/service/api/patient/education.api";
import { uploadSmallFilesApi } from "@/service/api/general/file.api";
import { putUpdatePatientApi } from "@/service/api/patient/patients.api";
import { getRegionCityApi, getRegionDistrictApi, getRegionVillageApi } from "@/service/api/patient/region.api";
import { getListRelationApi } from "@/service/api/patient/relation.api";
import { getListReligionApi } from "@/service/api/patient/religion.api";
import { getListStatusApi } from "@/service/api/patient/status.api";
import { getListTypeOfWorkApi } from "@/service/api/patient/type-of-work.api";
import { CreateFileBuilder } from "@/service/builder/file/create.builder";
import { FileBuilder } from "@/service/builder/file/file.builder";
import { PatientBuilder } from "@/service/builder/patient/patient.builder";
import { toastError, toastSuccess } from "@/utils/toast";
import { validate } from "@/validates";
import { PatientValidator } from "@/validates/patient.validator";
import { useMutation, useQuery, useQueryClient, UseQueryResult } from "@tanstack/react-query";
import { SyncCheckFunction } from "fastest-validator";
import { FormEvent, RefObject, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePatientDetailHooks } from "./patient-detail.hooks";

interface UpdatePatientHooks {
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
    getPatientDetailQuery: UseQueryResult<PatientBuilder, Error>;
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
    noRmRef: RefObject<HTMLInputElement>;
    formError: Record<string, string>;
    onSubmitted: (e: FormEvent<HTMLFormElement>) => void;
}

export function useUpdatePatientHooks(): UpdatePatientHooks {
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

    const noRmRef = useRef<HTMLInputElement>(null);

    const [guarantorGender, setGuarantorGender] = useState<string>(PatientGender.MALE);

    const { getPatientDetailQuery } = usePatientDetailHooks();

    const queryClient = useQueryClient();

    const educationQuery = useQuery({
        queryKey: [EDUCATION_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${EDUCATION_QUERY}-showAll`, storage, () =>
                getListEducationApi({ ...DefaultListPayload, showAll: true })
            ),
        staleTime: Infinity,
    });

    const relationQuery = useQuery({
        queryKey: [RELATION_QUERY],
        queryFn: () =>
            callApiWithCache(`${RELATION_QUERY}-showAll`, storage, () =>
                getListRelationApi({ ...DefaultListPayload, showAll: true })
            ),
        staleTime: Infinity,
    });

    const typeOfWorkQuery = useQuery({
        queryKey: [TYPE_OF_WORK_QUERY],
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

    const statusQuery = useQuery({
        queryKey: [STATUS_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${STATUS_QUERY}-showAll`, storage, () =>
                getListStatusApi({ ...DefaultListPayload, showAll: true })
            ),
        staleTime: Infinity,
    });

    const religionQuery = useQuery({
        queryKey: [RELIGION_QUERY, { ...DefaultListPayload, showAll: true }],
        queryFn: () =>
            callApiWithCache(`${RELIGION_QUERY}-showAll`, storage, () =>
                getListReligionApi({ ...DefaultListPayload, showAll: true })
            ),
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

    const updatePatientMutation = useMutation({
        mutationFn: (payload: UpdatePatientPayload) => {
            setIsLoading(true);
            return putUpdatePatientApi(payload);
        },
        onSuccess: (result: PatientBuilder) => {
            setIsLoading(false);
            queryClient.invalidateQueries({
                queryKey: [PATIENT_DETAIL_QUERY, { xid: result.getXid() }],
                exact: true,
            });

            const files: CreateFileBuilder[] = [];

            pushFiles(result.getIdentifierCardRecource(), identifierCardResource, files);
            pushFiles(result.getFamilyCardRecource(), familyCardResource, files);
            pushFiles(result.getInsuranceCardRecource(), insuranceCardResource, files);

            if (files.length > 0) {
                uploadFilesMutation.mutate(files);
            }

            toastSuccess("Berhasil mengedit pasien");
            navigate(result.getToDetailPatient());
        },
        onError: (error) => {
            setIsLoading(false);
            toastError(getError(error));
        },
    });

    useEffect(() => {
        if (!getPatientDetailQuery.data || !cityQuery.data) return;

        const city = cityQuery.data.items.find((item) => item.name === getPatientDetailQuery.data.getCity());

        if (city) {
            setCity(city);
        }
    }, [getPatientDetailQuery.data, cityQuery.data]);

    useEffect(() => {
        if (!getPatientDetailQuery.data || !districtQuery.data) return;

        const district = districtQuery.data.items.find(
            (item) => item.name === getPatientDetailQuery.data.getSubDistrict()
        );

        if (district) {
            setDistrict(district);
        }
    }, [getPatientDetailQuery.data, districtQuery.data, city]);

    useEffect(() => {
        if (!getPatientDetailQuery.data || !villageQuery.data) return;

        const village = villageQuery.data.items.find((item) => item.name === getPatientDetailQuery.data.getVillage());

        if (village) {
            setVillage(village);
        }
    }, [getPatientDetailQuery.data, villageQuery.data, district]);

    useEffect(() => {
        if (!district) return;
        if (!city) {
            setDistrict(null);
            return;
        }
        if (city.name !== district.parentName) {
            setDistrict(null);
        }
    }, [city]);

    useEffect(() => {
        if (!village) return;
        if (!district) {
            setVillage(null);
            return;
        }

        if (district.name !== village.parentName) {
            setVillage(null);
        }
    }, [district]);

    useEffect(() => {
        if (!getPatientDetailQuery.data) return;

        const bloodType = PatientBloodTypeSelect.find(
            (item) => item.value === getPatientDetailQuery.data.getBloodType()
        );

        if (bloodType) {
            setBloodType(bloodType);
        }

        const identifierType = PatientIdentifierType.find(
            (item) => item.value === getPatientDetailQuery.data.getIdentifierType()
        );

        if (identifierType) {
            setIdentifierType(identifierType);
        }

        setGender(getPatientDetailQuery.data.getGenderValue());

        setGuarantorGender(getPatientDetailQuery.data.getGuarantorGenderValue());

        setReligion({
            ...DefaultAttribute,
            name: getPatientDetailQuery.data.getReligionPatient().toUpperCase(),
            isCanEdit: false,
        });

        setRelation({
            ...DefaultAttribute,
            name: getPatientDetailQuery.data.getGuarantorRelation().toUpperCase(),
            isCanEdit: false,
        });

        setTypeOfWork({
            ...DefaultAttribute,
            name: getPatientDetailQuery.data.getTypeOfWork().toUpperCase(),
            isCanEdit: false,
        });

        setEducation({
            ...DefaultAttribute,
            name: getPatientDetailQuery.data.getEducation().toUpperCase(),
            isCanEdit: false,
        });

        setRelation({
            ...DefaultAttribute,
            name: getPatientDetailQuery.data.getRelation().toUpperCase(),
            isCanEdit: false,
        });

        setPatientStatus({
            ...DefaultAttribute,
            name: getPatientDetailQuery.data.getStatusPatient().toUpperCase(),
            isCanEdit: false,
        });

        setCity({
            id: 0,
            parentId: 0,
            parentName: getPatientDetailQuery.data.getProvince(),
            name: getPatientDetailQuery.data.getCity().toUpperCase(),
            level: LEVEL_REGION.CITY,
            createdAt: 0,
        });

        setDistrict({
            id: 0,
            parentId: 0,
            parentName: getPatientDetailQuery.data.getCity(),
            name: getPatientDetailQuery.data.getSubDistrict().toUpperCase(),
            level: LEVEL_REGION.DISTRICT,
            createdAt: 0,
        });

        setVillage({
            id: 0,
            parentId: 0,
            parentName: getPatientDetailQuery.data.getSubDistrict(),
            name: getPatientDetailQuery.data.getVillage().toUpperCase(),
            level: LEVEL_REGION.VILLAGE,
            createdAt: 0,
        });
    }, [getPatientDetailQuery.data]);

    const onSubmitted = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!getPatientDetailQuery.data) return;

        const payload: Partial<UpdatePatientPayload> = {
            xid: getPatientDetailQuery.data.getXid(),
            noRm: Number(noRmRef.current?.value),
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
            version: getPatientDetailQuery.data.getVersion(),
        };

        const errors = validate(PatientValidator.UpdatePatientPayload as SyncCheckFunction, payload);

        if (errors) {
            setFormError(errors);
            return;
        }

        setFormError({});

        updatePatientMutation.mutate(payload as UpdatePatientPayload);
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
        setFamilyCardResource,
        setIdentifierCardResource,
        setInsuranceCardResource,
        getPatientDetailQuery,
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
        noRmRef,
        formError,
        isLoading,
        onSubmitted,
    };
}
