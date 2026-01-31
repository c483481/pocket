const generateCode39 = (input: string) => {
    // Karakter yang didukung oleh Code 39
    const code39Chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-. $/+%";
    const code39Map = {
        "0": "101001101101",
        "1": "110100101011",
        "2": "101100101011",
        "3": "110110010101",
        "4": "101001101011",
        "5": "110100110101",
        "6": "101100110101",
        "7": "101001011011",
        "8": "110100101101",
        "9": "101100101101",
        A: "110101001011",
        B: "101101001011",
        C: "110110100101",
        D: "101011001011",
        E: "110101100101",
        F: "101101100101",
        G: "101010011011",
        H: "110101001101",
        I: "101101001101",
        J: "101011001101",
        K: "110101010011",
        L: "101101010011",
        M: "110110101001",
        N: "101011010011",
        O: "110101101001",
        P: "101101101001",
        Q: "101010110011",
        R: "110101011001",
        S: "101101011001",
        T: "101011011001",
        U: "110010101011",
        V: "100110101011",
        W: "110011010101",
        X: "100101101011",
        Y: "110010110101",
        Z: "100110110101",
        a: "110101001011",
        b: "101101001011",
        c: "110110100101",
        d: "101011001011",
        e: "110101100101",
        f: "101101100101",
        g: "101010011011",
        h: "110101001101",
        i: "101101001101",
        j: "101011001101",
        k: "110101010011",
        l: "101101010011",
        m: "110110101001",
        n: "101011010011",
        o: "110101101001",
        p: "101101101001",
        q: "101010110011",
        r: "110101011001",
        s: "101101011001",
        t: "101011011001",
        u: "110010101011",
        v: "100110101011",
        w: "110011010101",
        x: "100101101011",
        y: "110010110101",
        z: "100110110101",
        "-": "100101011011",
        ".": "110010101101",
        " ": "100110101101",
        $: "100100100101",
        "/": "100100101001",
        "+": "100101001001",
        "%": "101001001001",
        "*": "100101101101",
    };

    const validInput = input
        .toUpperCase()
        .split("")
        .filter((char) => code39Chars.includes(char))
        .join("");

    // Tambahkan * di awal dan akhir (karakteristik Code 39)
    const encodedInput = "*" + validInput + "*";

    // Inisialisasi hasil dengan quiet zone (margin)
    let result = "0000000000";

    // Enkode setiap karakter
    for (let i = 0; i < encodedInput.length; i++) {
        const char = encodedInput[i];
        const encoded = code39Map[char as keyof typeof code39Map];

        result += encoded;

        // Tambahkan separator antar karakter kecuali di akhir
        if (i < encodedInput.length - 1) {
            result += "0"; // separator antar karakter
        }
    }

    // Tambahkan quiet zone di akhir
    result += "0000000000";

    return result;
};

const generateBarcodePath = (code: string, barcodeWidth: number, barcodeHeight: number) => {
    if (!code) return "";

    let path = "";
    let position = 0;

    for (let i = 0; i < code.length; i++) {
        if (code[i] === "1") {
            path += `M${position},0 V${barcodeHeight} `;
            position += barcodeWidth;
        } else {
            position += barcodeWidth;
        }
    }

    return path;
};

export const generateBarcodeUrl = (
    value: string,
    { barcodeWidth, barcodeHeight }: { barcodeWidth?: number; barcodeHeight?: number }
): string => {
    if (!value) return "";

    const code = generateCode39(value);
    if (!code) {
        return "";
    }

    barcodeWidth = barcodeWidth || 2;
    barcodeHeight = barcodeHeight || 50;

    const path = generateBarcodePath(code, barcodeWidth, barcodeHeight);
    const width = code.length * barcodeWidth;

    // Buat SVG untuk barcode
    const svgContent = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${barcodeHeight}" viewBox="0 0 ${width} ${barcodeHeight}">
    <path d="${path}" stroke="black" stroke-width="${barcodeWidth}" />
  </svg>
`;

    // Konversi SVG ke data URL yang benar-benar bisa digunakan dalam tag img
    const dataUrl = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgContent)));
    return dataUrl;
};
