import { FILE_QUERY } from "@/constants/query";
import { useStorage } from "@/hooks/storage.hooks";
import { getFileApi } from "@/service/api/general/file.api";
import { FileBuilder } from "@/service/builder/file/file.builder";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

export function Image({
    xid,
    ...props
}: React.ImgHTMLAttributes<HTMLImageElement> & { xid?: string | null }): JSX.Element {
    const [file, setFile] = useState<FileBuilder | null>(null);
    const { ref, inView } = useInView({
        threshold: 0,
        triggerOnce: true, // Hanya trigger sekali saja
    });
    const storage = useStorage();

    const getFileQuery = useQuery({
        queryKey: [FILE_QUERY, { xid }],
        queryFn: async () => {
            const cache = await storage.getFile(xid!);

            if (cache) {
                return new FileBuilder(cache);
            }

            const data = await getFileApi(xid!);
            storage.saveFile(xid!, data.getFile());

            return data;
        },
        staleTime: Infinity,
        enabled: inView && !!xid,
    });

    useEffect(() => {
        if (getFileQuery.data) {
            setFile(getFileQuery.data);
        }
    }, [getFileQuery.data]);

    if (!xid) return <></>;

    if (!file) return <div className="loader mx-auto w-[50px]" ref={ref}></div>;

    return <img src={file.getURLFile()} {...props} />;
}
