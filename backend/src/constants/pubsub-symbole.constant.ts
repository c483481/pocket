interface PubsubEvent {
    createFiles: symbol;
    bulkCreateFiles: symbol;
}

export const pubsubEvent: PubsubEvent = {
    createFiles: Symbol("createFiles"),
    bulkCreateFiles: Symbol("bulkCreateFiles"),
};
