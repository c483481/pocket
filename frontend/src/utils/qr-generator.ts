import QRCode from "qrcode";
export const generateQRCodeDataURL = async (data: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        QRCode.toDataURL(data)
            .then((url) => {
                resolve(url);
            })
            .catch((err) => {
                reject(err);
            });
    });
};
