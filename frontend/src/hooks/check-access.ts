import { ACCESS_VALUE } from "@/constants/has_access";
import { useAuth } from "@/hooks/auth.hooks.ts";
import { checkAccess } from "@/utils/check-access.ts";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function useCheckAccess(attribute: string, value?: string) {
    const navigate = useNavigate();
    const auth = useAuth();

    useEffect(() => {
        if (!checkAccess(auth.ha, attribute, value)) {
            navigate("/forbidden");
        }
    }, [attribute, auth.ha, navigate, value]);
}

export function useActionAccess() {
    const auth = useAuth();

    return {
        canRegister: (resource: string) => checkAccess(auth.ha, resource, ACCESS_VALUE.REGISTER),
        canCreate: (resource: string) => checkAccess(auth.ha, resource, ACCESS_VALUE.CREATE),
        canUpdate: (resource: string) => checkAccess(auth.ha, resource, ACCESS_VALUE.UPDATE),
        canView: (resource: string) => checkAccess(auth.ha, resource),
        canDelete: (resource: string) => checkAccess(auth.ha, resource, ACCESS_VALUE.DELETE),
    };
}
