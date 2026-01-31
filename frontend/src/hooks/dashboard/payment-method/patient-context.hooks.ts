import { PatientBuilder } from "@/service/builder/patient/patient.builder";
import { createContext, useContext } from "react";

export const PatientContext = createContext<PatientBuilder | null>(null);

export function usePatientContext() {
    const context = useContext(PatientContext);

    if (!context) {
        throw new Error("usePatientContext must be used within an PatientProvider");
    }

    return context;
}
