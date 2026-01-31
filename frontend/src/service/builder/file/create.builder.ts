import { FileBuilder } from "./file.builder";

export class CreateFileBuilder {
    private readonly file: FileBuilder;
    private readonly xid: string;
    constructor(file: FileBuilder, xid: string) {
        this.file = file;
        this.xid = xid;
    }

    getName = (): string => this.file.getName();

    getXid = (): string => this.xid;

    getFile = (): File => this.file.getFile();
}
