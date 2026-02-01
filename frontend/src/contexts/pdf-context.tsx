// import { useRef } from "react";
import { DefaultPdfContext } from "./default-pdf.context";

export function usePdfContext({
    ctx,
    // data,
    setReady,
}: {
    data: Record<string, string>;
    ctx: string;
    setReady: () => void;
}): JSX.Element[] {
    // const numRef = useRef<number>(1);
    // const currentRef = useRef<number>(0);

    // const addCurrent = () => {
    //     currentRef.current += 1;
    //     if (numRef.current === currentRef.current) {
    //         setReady();
    //     }
    // };

    switch (ctx) {
        default:
            return DefaultPdfContext({ setReady });
    }
}
