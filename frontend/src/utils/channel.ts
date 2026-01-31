export class Channel {
    private readonly channel: BroadcastChannel;
    private readonly mapListeners: Map<string, (event: unknown) => void>;
    private onClose!: () => void;

    constructor(name: string) {
        this.channel = new BroadcastChannel(name);
        this.mapListeners = new Map();
        this.channel.onmessage = (event) => {
            const { type, data } = event.data;
            const listener = this.mapListeners.get(type);
            if (listener) {
                listener(data);
                return;
            }

            if (type === "close" && this.onClose) {
                this.onClose();
            }
        };
    }

    addEventListener = (type: string, listener: (event: unknown) => void) => {
        this.mapListeners.set(type, listener);
    };

    removeEventListener = (type: string) => {
        this.mapListeners.delete(type);
    };

    emit = (type: string, data: unknown) => {
        this.channel.postMessage({
            type,
            data,
            timestamp: Date.now(),
        });
    };

    setOnClose = (callback: () => void) => {
        this.onClose = callback;
    };

    close(): void {
        this.channel.postMessage({
            type: "close",
            timestamp: Date.now(),
        });
        this.channel.close();
    }
}
