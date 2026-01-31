import { DefaultListPayload } from "@/constants/default";
import { CLASS_QUERY, INSURANCE_QUERY, INSURANCE_TYPE_QUERY, PAYMENT_METHOD_QUERY } from "@/constants/query";
import { ClassesResult } from "@/dto/class.dto";
import { ListResult } from "@/dto/common.dto";
import { InsuranceTypeResult } from "@/dto/insurance-type.dto";
import { InsuranceResult } from "@/dto/insurance.dto";
import { PaymentMethodResult } from "@/dto/payment-method.dto";
import { useCheckXid } from "@/hooks/check-xid.hooks";
import { useErrorHooks } from "@/hooks/error.hooks";
import { useStorage } from "@/hooks/storage.hooks";
import { callApiWithCache } from "@/service/api/general/cache.api";
import { getListClassesApi } from "@/service/api/patient/class.api";
import { getListInsuranceTypeApi } from "@/service/api/patient/insurance-type.api";
import { getListInsuranceApi } from "@/service/api/patient/insurance.api";
import { getDetailPaymentMethodApi } from "@/service/api/patient/payment-method.api";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { ForwardedRef, RefObject, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useParams } from "react-router-dom";

export interface UpdatePaymentMethodArgs {
    paymentMethod: PaymentMethodResult;
    insurance: InsuranceResult | null;
    insuranceNumber: string;
    class: ClassesResult | null;
}

export interface PaymentMethodFunctionRef {
    getPaymentMethodInformation: () => UpdatePaymentMethodArgs | null;
}

export interface PaymentMethodError {
    insuranceNumber?: string;
    classXid?: string;
    insuranceXid?: string;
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
}

export function useUpdatePaymentMethodHooks(ref: ForwardedRef<PaymentMethodFunctionRef>): CreatePaymentMethodHooks {
    const storage = useStorage();
    const { xid } = useParams() as { xid: string };
    const check = useCheckXid(xid);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethodResult | null>(null);
    const [insuranceTypeSelected, setInsuranceTypeSelected] = useState<InsuranceTypeResult | null>(null);
    const [insuranceSelected, setInsuranceSelected] = useState<InsuranceResult | null>(null);
    const [classSelected, setClassSelected] = useState<ClassesResult | null>(null);

    const insuranceNumberRef = useRef<HTMLInputElement>(null);

    const getPaymentMethodInformation = (): UpdatePaymentMethodArgs | null => {
        if (!paymentMethod) {
            return null;
        }

        return {
            insurance: insuranceSelected,
            insuranceNumber: insuranceNumberRef.current ? insuranceNumberRef.current.value : "",
            class: classSelected,
            paymentMethod,
        };
    };

    useImperativeHandle(ref, () => ({
        getPaymentMethodInformation,
    }));

    const getDetailPaymentMethodQuery = useQuery({
        queryKey: [PAYMENT_METHOD_QUERY, { xid }],
        queryFn: () => getDetailPaymentMethodApi({ xid, join: "insurance,classes,insuranceType" }),
        enabled: check,
    });

    useErrorHooks(getDetailPaymentMethodQuery.error);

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
            callApiWithCache(`${INSURANCE_QUERY}-${insuranceTypeSelected?.xid}-showAll`, storage, () =>
                getListInsuranceApi({
                    ...DefaultListPayload,
                    showAll: true,
                    sortBy: "createdAt-asc",
                    filters: { insuranceTypeXid: insuranceTypeSelected?.xid || "" },
                })
            ),
        staleTime: Infinity,
        enabled: !!insuranceTypeSelected,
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
        if (getDetailPaymentMethodQuery.data) {
            setPaymentMethod(getDetailPaymentMethodQuery.data);

            if (insuranceNumberRef.current) {
                insuranceNumberRef.current.value = getDetailPaymentMethodQuery.data.insuranceNumber || "";
            }
        }
    }, [getDetailPaymentMethodQuery.data]);

    useEffect(() => {
        if (!insuranceTypeQuery.data || !getDetailPaymentMethodQuery.data) return;

        const insuranceType = insuranceTypeQuery.data.items.find(
            (item) => item.xid === getDetailPaymentMethodQuery.data.insurance?.insuranceType?.xid
        );
        if (insuranceType) {
            setInsuranceTypeSelected(insuranceType);
        }
    }, [insuranceTypeQuery.data, getDetailPaymentMethodQuery.data]);

    useEffect(() => {
        if (!insuranceQuery.data || !getDetailPaymentMethodQuery.data) return;

        const insurance = insuranceQuery.data.items.find(
            (item) => item.xid === getDetailPaymentMethodQuery.data.insurance?.xid
        );
        if (insurance) {
            setInsuranceSelected(insurance);
        }
    }, [insuranceQuery.data, getDetailPaymentMethodQuery.data, insuranceTypeSelected]);

    useEffect(() => {
        if (!classQuery.data || !getDetailPaymentMethodQuery.data) return;

        const classItem = classQuery.data.items.find(
            (item) => item.xid === getDetailPaymentMethodQuery.data.classes?.xid
        );
        if (classItem) {
            setClassSelected(classItem);
        }
    }, [classQuery.data, getDetailPaymentMethodQuery.data]);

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
    };
}
