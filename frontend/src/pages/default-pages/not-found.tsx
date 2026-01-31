import { getRedirectTo } from "@/utils/session-page";
import { useNavigate } from "react-router-dom";

export function Component() {
    const navigate = useNavigate();

    return (
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-light-white transition-colors duration-300 dark:bg-dark-white">
            {/* --- BACKGROUND DECORATIONS --- */}

            {/* Blob 1: Biru Dominan (Kiri Atas) */}
            <div className="animate-float absolute left-10 top-10 h-64 w-64 rounded-full bg-light-primary-blue/5 blur-3xl dark:bg-dark-primary-blue/10"></div>

            {/* Blob 2: Kuning Aksen (Kanan Bawah) - Aturan 10% */}
            <div className="animate-float animation-delay-2000 absolute bottom-10 right-10 h-48 w-48 rounded-full bg-light-primary-green/10 blur-3xl dark:bg-dark-primary-green/10"></div>

            {/* --- CONTENT --- */}
            <div className="relative z-10 mx-auto max-w-screen-xl px-4 py-8 text-center lg:px-6 lg:py-16">
                {/* 404 Watermark & Icon Container */}
                <div className="relative mb-8 flex items-center justify-center">
                    {/* Background Text "404" */}
                    <h1 className="select-none text-9xl font-extrabold tracking-tighter text-light-primary-blue/10 lg:text-[12rem] dark:text-dark-primary-blue/10">
                        404
                    </h1>
                </div>

                {/* Main Message */}
                <div className="relative z-20 mx-auto max-w-screen-sm">
                    <p className="mb-4 text-3xl font-bold tracking-tight text-light-black md:text-4xl dark:text-dark-black">
                        Halaman Tidak Ditemukan
                    </p>
                    <p className="mb-8 text-lg font-medium text-dark-gray dark:text-light-gray">
                        Maaf, halaman yang Anda cari mungkin telah dipindahkan atau Anda tidak memiliki izin untuk
                        mengaksesnya.
                    </p>

                    {/* Action Buttons */}
                    <div className="flex flex-col justify-center gap-4 sm:flex-row">
                        {/* Primary Button: Go Home (Blue) */}
                        <a
                            href="/"
                            className="inline-flex transform items-center justify-center rounded-lg bg-light-primary-blue px-6 py-3 text-sm font-bold text-light-white shadow-lg shadow-light-primary-blue/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-light-primary-blue-hover hover:shadow-xl dark:bg-dark-primary-blue dark:text-dark-black dark:hover:bg-dark-primary-blue-hover"
                        >
                            <i className="ri-home-4-line mr-2 text-lg"></i>
                            Dashboard Utama
                        </a>

                        {/* Secondary Button: Go Back (Outline/Gray) */}
                        <button
                            onClick={() => navigate(getRedirectTo())}
                            className="inline-flex transform items-center justify-center rounded-lg border border-light-gray bg-white px-6 py-3 text-sm font-bold text-dark-gray transition-all duration-200 hover:-translate-y-0.5 hover:bg-light-white-hover hover:text-light-black dark:border-dark-gray dark:bg-transparent dark:text-light-gray dark:hover:bg-dark-white-hover dark:hover:text-dark-black"
                        >
                            <i className="ri-arrow-left-line mr-2 text-lg"></i>
                            Kembali
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
