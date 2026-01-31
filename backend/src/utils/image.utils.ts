const allowedExtensions = [".png", ".jpg", ".jpeg", ".gif", ".webp"];

export function isImagePath(filePath: string) {
    if (typeof filePath !== "string" || filePath.trim() === "") {
        return false;
    }

    const fileExtension = filePath.toLowerCase().slice(((filePath.lastIndexOf(".") - 1) >>> 0) + 2);

    return allowedExtensions.includes(`.${fileExtension}`);
}
