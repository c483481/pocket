export const handlePreview = (url: string, isFullScreen: boolean = false) => {
    // Tentukan ukuran berdasarkan opsi
    const width = isFullScreen ? window.screen.availWidth : 800;
    const height = isFullScreen ? window.screen.availHeight : 600;

    const left = isFullScreen ? 0 : (window.innerWidth - width) / 2 + window.screenX;
    const top = isFullScreen ? 0 : (window.innerHeight - height) / 2 + window.screenY;

    // Open in popup window with specific size and position
    window.open(
        url,
        "filePreview",
        `width=${width},height=${height},top=${top},left=${left},popup=yes,toolbar=no,menubar=no,location=no,status=no,resizable=yes,scrollbars=yes`
    );
};
