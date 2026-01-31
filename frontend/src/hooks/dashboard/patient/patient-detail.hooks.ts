import { PATIENT_DETAIL_QUERY } from "@/constants/query";
import { GetDetail_Payload } from "@/dto/common.dto";
import { useCheckXid } from "@/hooks/check-xid.hooks";
import { useErrorHooks } from "@/hooks/error.hooks";
import { getDetailPatientApi } from "@/service/api/patient/patients.api";
import { PatientBuilder } from "@/service/builder/patient/patient.builder";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

export interface PatientDetailHooks {
    getPatientDetailQuery: UseQueryResult<PatientBuilder, Error>;
}

export function usePatientDetailHooks(): PatientDetailHooks {
    const { xid } = useParams();
    const check = useCheckXid(xid);
    const getPatientDetailQuery = useQuery({
        queryFn: () => getDetailPatientApi({ xid } as GetDetail_Payload),
        queryKey: [PATIENT_DETAIL_QUERY, { xid }],
        enabled: check,
    });

    useErrorHooks(getPatientDetailQuery.error);

    return {
        getPatientDetailQuery,
    };
}
