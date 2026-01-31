import { PdfTemplateContext } from "@/hooks/pdf-template.hooks";

export function PdfTemplateProvider({ children, data }: { children: JSX.Element; data: () => void }): JSX.Element {
    return <PdfTemplateContext.Provider value={data}>{children}</PdfTemplateContext.Provider>;
}
