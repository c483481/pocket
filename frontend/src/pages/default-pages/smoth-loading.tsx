function SmoothLoading() {
    return (
        <div className="fixed inset-0 z-[999999] flex h-full w-full items-center justify-center bg-light-white/80 backdrop-blur-sm transition-colors duration-300 dark:bg-dark-black/90">
            <div className="relative flex items-center justify-center">
                <div className="absolute h-20 w-20 animate-spin rounded-full border-4 border-b-transparent border-l-light-primary-blue border-r-light-primary-blue border-t-transparent opacity-80 dark:border-l-dark-primary-blue dark:border-r-dark-primary-blue"></div>

                <div className="h-12 w-12 animate-spin rounded-full border-4 border-b-light-primary-green border-l-transparent border-r-transparent border-t-light-primary-green dark:border-b-dark-primary-green dark:border-t-dark-primary-green"></div>

                <div className="absolute">
                    <i className="ri-shield-flash-fill animate-pulse text-xl text-light-primary-blue dark:text-dark-primary-blue"></i>
                </div>
            </div>

            <div className="absolute mt-32 animate-pulse text-sm font-bold tracking-wider text-light-primary-blue dark:text-dark-primary-blue">
                MEMUAT SYSTEM...
            </div>
        </div>
    );
}

export default SmoothLoading;
