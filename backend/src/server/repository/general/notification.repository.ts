import { NotificationRepository } from "../../../contract/repository.contract";
import { AppDataSource } from "../../../module/datasource.module";
import { Mailer } from "../../../module/mailer";
import { BaseRepository } from "../base.repository";

export class Notification extends BaseRepository implements NotificationRepository {
    private mail!: Mailer;

    init(datasource: AppDataSource): void {
        this.mail = datasource.mailer;
    }

    sendMail = async (to: string | string[], subject: string, text?: string, html?: string): Promise<void> => {
        await this.mail.sendMail(to, subject, text, html);
    };
}
