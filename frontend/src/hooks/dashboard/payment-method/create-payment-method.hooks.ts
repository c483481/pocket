import { BPJS_INSURANCE, BPJS_INSURANCE_TYPE } from "@/constants/bpjs";
import { DefaultListPayload } from "@/constants/default";
import { CLASS_QUERY, INSURANCE_QUERY, INSURANCE_TYPE_QUERY } from "@/constants/query";
import { ClassesResult } from "@/dto/class.dto";
import { ListResult } from "@/dto/common.dto";
import { InsuranceTypeResult } from "@/dto/insurance-type.dto";
import { InsuranceResult } from "@/dto/insurance.dto";
import { useStorage } from "@/hooks/storage.hooks";
import { callApiWithCache } from "@/service/api/general/cache.api";
import { getListClassesApi } from "@/service/api/patient/class.api";
import { getListInsuranceTypeApi } from "@/service/api/patient/insurance-type.api";
import { getListInsuranceApi } from "@/service/api/patient/insurance.api";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { ForwardedRef, RefObject, useEffect, useImperativeHandle, useRef, useState } from "react";

export interface CreatePaymentMethodArgs {
    insurance: InsuranceResult | null;
    insuranceNumber: string | null;
    class: ClassesResult | null;
}

export interface PaymentMethodFunctionRef {
    getPaymentMethodInformation: () => CreatePaymentMethodArgs | null;
}

export interface CreatePaymentMethodHooks {
    // value
    insuranceTypeSelected: InsuranceTypeResult | null;
    insuranceSelected: InsuranceResult | null;
    classSelected: ClassesResult | null;
    // onChange
    setInsuranceTypeSelected: (payload: InsuranceTypeResult | null) => void;
    setInsuranceSelected: (payload: InsuranceResult | null) => void;
    setClassSelected: (payload: ClassesResult | null) => void;
    // query
    insuranceTypeQuery: UseQueryResult<ListResult<InsuranceTypeResult>, Error>;
    insuranceQuery: UseQueryResult<ListResult<InsuranceResult>, Error>;
    classQuery: UseQueryResult<ListResult<ClassesResult>, Error>;
    // ref
    insuranceNumberRef: RefObject<HTMLInputElement>;
    // validation
    isValidBpjsNumber: boolean;
}

export function useCreatePaymentMethodHooks(ref: ForwardedRef<PaymentMethodFunctionRef>): CreatePaymentMethodHooks {
    const [insuranceTypeSelected, setInsuranceTypeSelected] = useState<InsuranceTypeResult | null>(null);
    const [insuranceSelected, setInsuranceSelected] = useState<InsuranceResult | null>(null);
    const [classSelected, setClassSelected] = useState<ClassesResult | null>(null);
    const [isValidBpjsNumber, setIsValidBpjsNumber] = useState<boolean>(false);

    const storage = useStorage();

    const insuranceNumberRef = useRef<HTMLInputElement>(null);

    const getPaymentMethodInformation = (): CreatePaymentMethodArgs | null => {
        return {
            insurance: insuranceSelected,
            insuranceNumber: insuranceNumberRef.current?.value ? insuranceNumberRef.current.value : null,
            class: classSelected,
        };
    };

    useEffect(() => {
        const intervalId = setInterval(() => {
            if (insuranceSelected?.name === BPJS_INSURANCE && insuranceTypeSelected?.name === BPJS_INSURANCE_TYPE) {
                setIsValidBpjsNumber(insuranceNumberRef.current?.value?.length === 13);
            }
        }, 1000);

        return () => {
            clearInterval(intervalId);
        };
    }, [insuranceSelected, insuranceTypeSelected]);

    useImperativeHandle(ref, () => ({
        getPaymentMethodInformation,
    }));

    const insuranceTypeQuery = useQuery({
        queryKey: [
            INSURANCE_TYPE_QUERY,
            {
                ...DefaultListPayload,
                showAll: true,
                sortBy: "createdAt-asc",
            },
        ],
        queryFn: () =>
            callApiWithCache(`${INSURANCE_TYPE_QUERY}-showAll`, storage, () =>
                getListInsuranceTypeApi({
                    ...DefaultListPayload,
                    showAll: true,
                    sortBy: "createdAt-asc",
                })
            ),
        staleTime: Infinity,
    });

    const insuranceQuery = useQuery({
        queryKey: [
            INSURANCE_QUERY,
            {
                ...DefaultListPayload,
                showAll: true,
                sortBy: "createdAt-asc",
                filters: { insuranceTypeXid: insuranceTypeSelected?.xid || "" },
            },
        ],
        queryFn: () =>
            callApiWithCache(`${INSURANCE_QUERY}-showAll-${insuranceTypeSelected?.xid}`, storage, () =>
                getListInsuranceApi({
                    ...DefaultListPayload,
                    showAll: true,
                    sortBy: "createdAt-asc",
                    filters: { insuranceTypeXid: insuranceTypeSelected?.xid || "" },
                })
            ),
        staleTime: Infinity,
        enabled: insuranceTypeSelected !== null,
    });

    const classQuery = useQuery({
        queryKey: [CLASS_QUERY],
        queryFn: () =>
            callApiWithCache(`${CLASS_QUERY}-showAll`, storage, () =>
                getListClassesApi({
                    ...DefaultListPayload,
                    showAll: true,
                    sortBy: "createdAt-asc",
                })
            ),
        staleTime: Infinity,
    });

    useEffect(() => {
        if (insuranceTypeQuery.data) {
            setInsuranceTypeSelected(insuranceTypeQuery.data.items[0]);
        }
    }, [insuranceTypeQuery.data]);

    useEffect(() => {
        if (insuranceQuery.data) {
            setInsuranceSelected(insuranceQuery.data.items[0]);
        }
    }, [insuranceQuery.data]);

    useEffect(() => {
        if (classQuery.data) {
            setClassSelected(classQuery.data.items[0]);
        }
    }, [classQuery.data]);

    return {
        // value
        insuranceTypeSelected,
        insuranceSelected,
        classSelected,
        // onChange
        setInsuranceTypeSelected,
        setInsuranceSelected,
        setClassSelected,
        // query
        insuranceTypeQuery,
        insuranceQuery,
        classQuery,
        // ref
        insuranceNumberRef,
        isValidBpjsNumber,
    };
}
