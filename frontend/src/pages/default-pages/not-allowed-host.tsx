export function NotAllowedHost(): JSX.Element {
    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-light-white px-4 transition-colors duration-300 dark:bg-dark-white">
            {/* --- BACKGROUND DECORATIONS --- */}
            {/* Blob 1: Biru (Kiri Atas) */}
            <div className="animate-float absolute left-[-10%] top-[-10%] h-64 w-64 rounded-full bg-light-primary-blue/10 blur-3xl dark:bg-dark-primary-blue/10"></div>

            {/* Blob 2: Kuning (Kanan Bawah) */}
            <div className="animate-float animation-delay-2000 absolute bottom-[-10%] right-[-10%] h-64 w-64 rounded-full bg-light-primary-green/10 blur-3xl dark:bg-dark-primary-green/10"></div>

            {/* --- CONTENT CARD --- */}
            <div className="relative z-10 w-full max-w-md text-center">
                {/* Main Card */}
                <div className="overflow-hidden rounded-lg border-t-4 border-light-primary-green bg-white p-8 shadow-xl shadow-light-gray/30 transition-colors duration-300 dark:border-dark-primary-green dark:bg-dark-white-hover dark:shadow-none">
                    {/* Icon Box */}
                    <div className="mb-6 flex justify-center">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-light-primary-green/10 dark:bg-dark-primary-green/10">
                            {/* Menggunakan icon perisai silang (Remix Icon) dengan warna accent kuning */}
                            <i className="ri-shield-cross-fill animate-pulse text-5xl text-light-primary-green dark:text-dark-primary-green"></i>
                        </div>
                    </div>

                    {/* Title */}
                    <h1 className="mb-4 text-3xl font-extrabold text-light-black dark:text-dark-black">
                        Akses Ditolak
                    </h1>

                    {/* Body Paragraph */}
                    <p className="mb-6 text-lg font-medium text-dark-gray dark:text-light-gray">
                        Hostname perangkat Anda tidak diizinkan untuk mengakses aplikasi internal ini.
                    </p>

                    {/* Divider */}
                    <div className="my-6 border-t border-light-gray dark:border-dark-gray/50"></div>

                    {/* Footer Help Text */}
                    <div className="flex items-center justify-center space-x-2 text-sm text-dark-gray-hover dark:text-light-gray-hover">
                        <p>Silakan hubungi administrator sistem IT Anda untuk informasi lebih lanjut.</p>
                    </div>
                </div>

                {/* Bottom System Info (Optional) */}
                <p className="mt-8 text-xs font-medium text-light-gray-hover dark:text-dark-gray">
                    System Security • Protocol Violation
                </p>
            </div>
        </main>
    );
}
