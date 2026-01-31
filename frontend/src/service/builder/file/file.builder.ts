export class FileBuilder {
    private readonly file: File;
    private readonly mimeType: string;

    constructor(file: File) {
        this.file = file;
        this.mimeType = file.type;
    }

    getName = (): string => {
        // Split nama file dan extension
        const [filename, ext] = this.file.name.split(/\.(?=[^.]+$)/);

        // Proses nama file:
        // 1. Ubah ke lowercase
        // 2. Ganti | dengan -
        // 3. Ganti . dengan - (kecuali yang memisahkan extension)
        const processedName = filename.toLowerCase().replace(/\|/g, "-").replace(/\./g, "-");

        return `${processedName}.${ext.toLowerCase()}|${this.file.size}`;
    };

    getContentType = (): string => {
        return this.mimeType;
    };

    getURLWebP = async (): Promise<string> => {
        return this.toWebPURL();
    };

    getFile = (): File => {
        return this.file;
    };

    getURLFile = (): string => {
        return URL.createObjectURL(this.file);
    };

    getSizeKB = (): number => {
        return Math.round((this.file.size / 1024) * 100) / 100;
    };

    getSizeMB = (): number => {
        return Math.round((this.file.size / (1024 * 1024)) * 100) / 100;
    };

    compress = async (): Promise<FileBuilder> => {
        if (this.mimeType.startsWith("image/")) {
            return this.compressImage();
        } else {
            throw new Error("Unsupported file type. Only images and PDFs are supported.");
        }
    };

    private compressImage = async (): Promise<FileBuilder> => {
        const image = document.createElement("img");
        const fileURL = this.getURLFile();

        return new Promise((resolve) => {
            image.onload = async () => {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    resolve(this);
                    return;
                }

                const maxDimension = 500;
                let width = image.width;
                let height = image.height;

                if (width > height) {
                    if (width > maxDimension) {
                        height = (height / width) * maxDimension;
                        width = maxDimension;
                    }
                } else {
                    if (height > maxDimension) {
                        width = (width / height) * maxDimension;
                        height = maxDimension;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            if (blob.size > this.file.size) {
                                resolve(this);
                                return;
                            }
                            const compressedFile = new File([blob], this.file.name, {
                                type: this.mimeType,
                                lastModified: Date.now(),
                            });
                            resolve(new FileBuilder(compressedFile));
                        } else {
                            resolve(this);
                        }
                    },
                    this.mimeType,
                    0.7 // kualitas 70%
                );
            };

            image.onerror = () => resolve(this);
            image.src = fileURL;
        });
    };

    private toWebPURL = async (): Promise<string> => {
        if (!this.mimeType.startsWith("image/")) {
            throw new Error("getURLWebP is only supported for image files.");
        }

        const image = document.createElement("img");
        const fileURL = this.getURLFile();

        return new Promise((resolve) => {
            image.onload = () => {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    resolve(this.getURLFile());
                    return;
                }

                canvas.width = image.width;
                canvas.height = image.height;
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(URL.createObjectURL(blob));
                    } else {
                        resolve(this.getURLFile());
                    }
                }, "image/webp");
            };

            image.onerror = () => resolve(this.getURLFile());
            image.src = fileURL;
        });
    };
}
