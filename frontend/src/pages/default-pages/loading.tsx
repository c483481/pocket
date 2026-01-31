export default function Loading() {
    return (
        <div className="/* Background: Gradasi halus sesuai brand */ relative flex h-screen w-screen items-center justify-center overflow-hidden bg-gradient-to-br from-light-white via-[#EBF5FF] to-light-primary-blue/20 transition-colors duration-300 dark:from-dark-white dark:via-[#1B2434] dark:to-dark-primary-blue/30">
            {/* Floating Decorations */}
            {/* Blob 1: Warna Biru Utama (Kiri Atas) */}
            <div className="animate-float absolute left-20 top-10 h-32 w-32 rounded-full bg-light-primary-blue opacity-20 blur-3xl dark:bg-dark-primary-blue dark:opacity-20"></div>

            {/* Blob 2: Warna Kuning Aksen (Kanan Bawah) - Sesuai aturan 10% */}
            <div className="animate-float animation-delay-2000 absolute bottom-10 right-20 h-40 w-40 rounded-full bg-light-primary-green opacity-30 blur-3xl dark:bg-dark-primary-green dark:opacity-10"></div>

            {/* Spinner and Loading Text */}
            <div className="relative z-10 flex flex-col items-center space-y-6">
                {/* Spinner: Menggunakan SVG asli Anda tapi dengan warna brand */}
                <div className="relative">
                    {/* Efek Glow di belakang spinner */}
                    <div className="absolute inset-0 rounded-full bg-light-primary-blue/30 blur-lg dark:bg-dark-primary-blue/40"></div>

                    <svg
                        className="relative h-14 w-14 animate-spin text-light-primary-blue transition-colors duration-300 dark:text-dark-primary-blue"
                        fill="none"
                        viewBox="0 0 32 32"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            clipRule="evenodd"
                            d="M15.165 8.53a.5.5 0 01-.404.58A7 7 0 1023 16a.5.5 0 011 0 8 8 0 11-9.416-7.874.5.5 0 01.58.404z"
                            fill="currentColor"
                            fillRule="evenodd"
                        />
                    </svg>
                </div>

                {/* Loading Text with Glass Effect */}
                {/* Style diperbarui: Border tipis, background blur, teks tajam */}
                <div className="flex items-center space-x-1 rounded-full border border-white/50 bg-white/40 px-8 py-2 shadow-xl shadow-light-primary-blue/10 backdrop-blur-md transition-colors duration-300 dark:border-dark-gray/30 dark:bg-dark-white-hover/30 dark:shadow-none">
                    <span className="text-sm font-bold uppercase tracking-widest text-light-primary-blue dark:text-light-white">
                        Memuat System
                    </span>

                    {/* Animasi titik-titik */}
                    <div className="flex space-x-1 pl-1">
                        <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-light-primary-green [animation-delay:-0.3s] dark:bg-dark-primary-green"></div>
                        <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-light-primary-green [animation-delay:-0.15s] dark:bg-dark-primary-green"></div>
                        <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-light-primary-green dark:bg-dark-primary-green"></div>
                    </div>
                </div>
            </div>

            {/* Optional: Overlay halus untuk tekstur */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/20 to-transparent dark:from-black/20"></div>
        </div>
    );
}
