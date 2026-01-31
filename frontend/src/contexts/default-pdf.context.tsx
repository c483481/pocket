import { Page } from "@react-pdf/renderer";
import { useEffect } from "react";

export function DefaultPdfContext({ setReady }: { setReady: () => void }): JSX.Element[] {
    useEffect(() => {
        setReady();
    }, [setReady]);

    return [<Page size="A4"></Page>];
}
