import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isValid } from "ulidx";

export function useCheckXid(xid: string | null | undefined): boolean {
    const navigate = useNavigate();
    const [check, setCheck] = useState(false);

    useEffect(() => {
        if (!xid) {
            navigate("/not-found");
            return;
        }
        if (!isValid(xid)) {
            navigate("/not-found");
            return;
        }

        setCheck(true);
    }, [xid]);

    return check;
}
