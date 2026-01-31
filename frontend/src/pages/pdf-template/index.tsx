import { useSetTitle } from "@/hooks/set-title";
import { Document, Font, OnRenderProps, PDFViewer } from "@react-pdf/renderer";
import { Fragment, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Loading from "../default-pages/loading";
import { usePdfContext } from "@/contexts/pdf-context";

Font.register({
    family: "Tinos",
    fonts: [
        { src: "/font/Tinos-Regular.ttf", fontWeight: "normal" },
        { src: "/font/Tinos-Bold.ttf", fontWeight: "bold" },
        { src: "/font/Tinos-Italic.ttf", fontStyle: "italic" },
        { src: "/font/Tinos-BoldItalic.ttf", fontWeight: "bold", fontStyle: "italic" },
    ],
});

export function Component(): JSX.Element {
    const [searchParams] = useSearchParams();
    const [ready, setReady] = useState(false);
    const ctx = searchParams.get("ctx") || "";
    const data = JSON.parse(searchParams.get("data") || "{}") as Record<string, string>;
    const title = searchParams.get("title") || `Document Template`;
    const autoDownload = searchParams.get("autoDownload") === "true";
    const pdfRef = useRef(null);

    useSetTitle(title);

    const pdfContext = usePdfContext({ data, ctx, setReady: () => setReady(true) });

    return (
        <div className="h-[100vh] w-[100vw]">
            {ready ? (
                <PDFViewer ref={pdfRef} width="100%" height="100%">
                    <Document
                        title={title}
                        subject={title}
                        keywords={title}
                        creationDate={new Date()}
                        onRender={(props: OnRenderProps) => {
                            if (!autoDownload) return;
                            if (!props.blob) return;
                            const url = URL.createObjectURL(props.blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${title}.pdf`;
                            a.click();
                            window.close();
                        }}
                    >
                        {pdfContext.map((item, index) => (
                            <Fragment key={index}>{item}</Fragment>
                        ))}
                    </Document>
                </PDFViewer>
            ) : (
                <Loading />
            )}
        </div>
    );
}
