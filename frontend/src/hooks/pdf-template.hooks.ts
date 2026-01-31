import { createContext, useContext } from "react";

type PdfTemplateType = () => void;

export const PdfTemplateContext = createContext<PdfTemplateType | null>(null);

export function usePdfTemplate() {
    const context = useContext(PdfTemplateContext);

    if (!context) {
        throw new Error("usePdfTemplate must be used within an PdfTemplateProvider");
    }

    return context;
}
