import { DefaultListPayload } from "@/constants/default.ts";
import { PATIENT_LIST_QUERY } from "@/constants/query.ts";
import { ListPayload, ListResult } from "@/dto/common.dto.ts";
import { getListPatientsApi } from "@/service/api/patient/patients.api";
import { PatientBuilder } from "@/service/builder/patient/patient.builder";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { FormEvent, RefObject, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export interface FiltersPagination {
    filterNameRef: RefObject<HTMLInputElement>;
    filterRMRef: RefObject<HTMLInputElement>;
    filterBirthDate: RefObject<HTMLInputElement>;
    filterNik: RefObject<HTMLInputElement>;
    filterInsurance: RefObject<HTMLInputElement>;
}

export interface PatientHooksPagination {
    filter: FiltersPagination;
    onSubmitEvent: (e: FormEvent<HTMLFormElement>) => void;
    getListPatientQuery: UseQueryResult<ListResult<PatientBuilder>, Error>;
    setSkip: (page: number) => void;
    maxPage: number;
    currentPage: number;
    triggerEvent: () => void;
}

export function usePatientHooksPagination(): PatientHooksPagination {
    const [param] = useSearchParams();
    const navigate = useNavigate();
    const filterNameRef = useRef<HTMLInputElement>(null);
    const filterRMRef = useRef<HTMLInputElement>(null);
    const filterBirthDate = useRef<HTMLInputElement>(null);
    const filterNik = useRef<HTMLInputElement>(null);
    const filterInsurance = useRef<HTMLInputElement>(null);
    const [maxPage, setMaxPage] = useState<number>(1);
    const limit = 10;

    const page = Number(param.get("page") || "1");
    const currentPage = page <= 0 ? 1 : page;
    const skipValue = (currentPage - 1) * limit;

    const [listPayload, setListPayload] = useState<ListPayload>(() => ({
        ...DefaultListPayload,
        limit: limit,
        skip: skipValue,
    }));

    const navigateToFirstPage = () => {
        if (currentPage === 1) return;
        navigate(`?page=1`);
    };

    useEffect(() => {
        setListPayload((prev) => ({
            ...prev,
            skip: skipValue,
        }));
    }, [skipValue, listPayload.limit]);

    const getListPatientQuery = useQuery({
        queryKey: [PATIENT_LIST_QUERY, { ...listPayload }],
        queryFn: () => getListPatientsApi(listPayload),
    });

    useEffect(() => {
        if (!getListPatientQuery.data) return;

        const currentMaxPage = Math.ceil(getListPatientQuery.data.count / limit);

        if (maxPage !== currentMaxPage) setMaxPage(currentMaxPage);
    }, [getListPatientQuery.data]);

    const getFilterName = (): string | undefined => {
        const value = filterNameRef.current?.value?.trim();
        return value ? value : undefined;
    };

    const getFilterID = (): number | undefined => {
        const value = filterRMRef.current?.value;
        return value && !isNaN(Number(value)) ? Number(value) : undefined;
    };

    const getFilterDate = (): string | undefined => {
        const value = filterBirthDate.current?.value?.trim();
        return value ? value : undefined;
    };

    const getFiltersNIK = (): string | undefined => {
        const value = filterNik.current?.value?.trim();
        return value ? value : undefined;
    };

    const getFilterInsuranceNumber = (): string | undefined => {
        const value = filterInsurance.current?.value?.trim();
        return value ? value : undefined;
    };

    const triggerEvent = () => {
        const filters: Record<string, unknown> = {};
        const filterName = getFilterName();
        const filterID = getFilterID();
        const filterDate = getFilterDate();
        const filterNik = getFiltersNIK();
        const filterInsurance = getFilterInsuranceNumber();
        let join!: string;

        if (filterName) {
            filters.name = filterName;
        }

        if (filterID) {
            filters.noRM = filterID;
        }

        if (filterDate) {
            filters.birthDate = filterDate;
        }

        if (filterNik) {
            filters.identifierNumber = filterNik;
        }

        if (filterInsurance) {
            filters.insuranceNumber = filterInsurance;
            join = "paymentMethods";
        }

        setListPayload((prev) => ({
            ...prev,
            filters,
            skip: 0,
            join,
        }));

        navigateToFirstPage();
    };

    const onSubmitEvent = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        triggerEvent();
    };

    const setSkip = (page: number): void => {
        navigate(`?page=${page}&notScroll`);
    };

    return {
        filter: {
            filterNameRef,
            filterRMRef,
            filterBirthDate,
            filterNik,
            filterInsurance,
        },
        onSubmitEvent,
        getListPatientQuery,
        setSkip,
        maxPage,
        currentPage,
        triggerEvent,
    };
}
