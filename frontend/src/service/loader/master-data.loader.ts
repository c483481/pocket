import { MasterDataContext } from "@/constants/master-data-context";
import { LoaderFunctionArgs, redirect } from "react-router-dom";

export function CheckMasterData({ params }: LoaderFunctionArgs) {
    const context = params.ctx;

    if (!context) {
        return redirect("/not-found");
    }

    const allowedContext = Object.keys(MasterDataContext);

    if (!allowedContext.includes(context)) {
        return redirect("/not-found");
    }

    return null;
}
