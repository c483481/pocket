import { generateQRCodeDataURL } from "@/utils/qr-generator";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

export function QrImage({ text, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { text: string }): JSX.Element {
    const [file, setFile] = useState<string | null>(null);
    const { ref, inView } = useInView({
        threshold: 0,
        triggerOnce: true, // Hanya trigger sekali saja
    });

    const getFileQuery = useQuery({
        queryKey: [text],
        queryFn: async () => generateQRCodeDataURL(text),
        staleTime: Infinity,
        enabled: inView,
    });

    useEffect(() => {
        if (getFileQuery.data) {
            setFile(getFileQuery.data);
        }
    }, [getFileQuery.data]);

    if (!file) return <div className="loader mx-auto w-[50px]" ref={ref}></div>;

    return <img src={file} {...props} />;
}
