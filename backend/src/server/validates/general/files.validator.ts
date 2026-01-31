import { baseValidator, validFileName } from "../base.validator";

export class FilesValidator {
    static CreateFilesPayload = baseValidator.compile({
        name: {
            type: "string",
            custom: validFileName,
        },
        $$strict: true,
    });
}
