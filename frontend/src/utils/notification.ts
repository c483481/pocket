export const notifyNewMessage = (title: string, message: string) => {
    // Cek apakah user sedang melihat tab aktif
    const isTabActive = document.visibilityState === "visible";

    if (isTabActive) {
        return; // Tidak perlu notifikasi jika tab aktif
    }
    // Kirim notifikasi browser jika tidak sedang aktif
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, {
            body: message,
            icon: "/logo.png",
        });
    }

    // Mainkan suara notifikasi
    const audio = new Audio("/notification.wav");
    audio.play().catch((err) => {
        console.warn("Tidak bisa memutar suara notifikasi:", err);
    });
};
