import Swal, { SweetAlertOptions, SweetAlertResult } from "sweetalert2";

const SwalDark = Swal.mixin({
    background: "#2c2c2c",
    color: "#ffffff",
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    customClass: {
        popup: "swal2-dark",
    },
});

export function SwalTheme(
    options: SweetAlertOptions,
    theme: "light" | "dark" = "light"
): Promise<SweetAlertResult<unknown>> {
    if (theme === "light") {
        return Swal.fire(options);
    }
    return SwalDark.fire(options);
}
