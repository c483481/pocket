import { FILE_QUERY } from "@/constants/query";
import { getFileApi } from "@/service/api/general/file.api";
import { FileBuilder } from "@/service/builder/file/file.builder";
import { useQuery } from "@tanstack/react-query";
import { useStorage } from "./storage.hooks";

export const useGetImage = (
    xid?: string | null
): {
    loading: boolean;
    imageUrl: string | null;
} => {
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
        enabled: !!xid,
    });

    return {
        loading: getFileQuery.isLoading,
        imageUrl: getFileQuery.data ? getFileQuery.data.getURLFile() : null,
    };
};
