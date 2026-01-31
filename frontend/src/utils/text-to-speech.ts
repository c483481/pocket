export async function TextToSpeech(text: string, timout = 2000, retry: number = 3) {
    if (!("speechSynthesis" in window)) {
        console.warn("SpeechSynthesis not supported in this browser");
        return false;
    }
    if (retry === 0) {
        console.log("Batas Retry sudah melewati bataas");
        return false;
    }
    try {
        const audioContext = new (window.AudioContext || window.AudioContext)();

        const voicesPromise = new Promise((resolve) => {
            if (speechSynthesis.getVoices().length) {
                resolve(true);
            } else {
                speechSynthesis.onvoiceschanged = () => resolve(true);
            }
        });

        await Promise.race([
            voicesPromise,
            new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 2000)),
        ]);

        const voices = window.speechSynthesis.getVoices();
        const indonesianVoice = voices.find((voice) => voice.lang.includes("id")) || voices[0];

        if (!indonesianVoice) return false;

        await new Promise<void>(async (resolve, reject) => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.pitch = 1;
            utterance.rate = 1;
            utterance.volume = 1;
            utterance.voice = indonesianVoice;

            const timeoutId = setTimeout(() => {
                window.speechSynthesis.cancel();
                reject(new Error("Timeout"));
            }, timout);

            utterance.onend = () => {
                clearTimeout(timeoutId);
                audioContext.close();
                resolve();
            };

            utterance.onerror = () => {
                clearTimeout(timeoutId);
                audioContext.close();
                reject(new Error("Speech Error"));
            };

            await new Promise((r) => setTimeout(r, 100));

            window.speechSynthesis.speak(utterance);
        });

        return true;
    } catch (error) {
        console.warn("Queue announcement skipped:", error);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return TextToSpeech(text, timout, retry - 1);
    }
}
