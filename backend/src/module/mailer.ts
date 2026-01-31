import nodemailer, { Transporter } from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";

export interface MailerConfig {
    smtpHost: string;
    smtpPort: number;
    smtpEmail: string;
    smtpSecure: boolean;
    smtpPass: string;
}

export interface Mailer {
    sendMail(to: string | string[], subject: string, text?: string, html?: string): Promise<void>;

    connect(): Promise<void>;
}

export class Mail implements Mailer {
    private readonly transporter: Transporter<SMTPTransport.SentMessageInfo, SMTPTransport.Options>;

    private readonly email: string;
    constructor(config: MailerConfig) {
        this.transporter = nodemailer.createTransport({
            host: config.smtpHost,
            port: config.smtpPort,
            secure: config.smtpSecure, // true for 465, false for other ports
            auth: {
                user: config.smtpEmail,
                pass: config.smtpPass,
            },
        });

        this.email = config.smtpEmail;
    }

    connect = async (): Promise<void> => {
        await this.transporter.verify();
    };

    sendMail = async (to: string | string[], subject: string, text?: string, html?: string): Promise<void> => {
        try {
            const info = await this.transporter.sendMail({
                from: this.email,
                to: Array.isArray(to) ? to.join(", ") : to,
                subject: subject,
                text: text,
                html: html,
            });
            console.log("Email sent successfully:", info.response);
        } catch (error) {
            console.error("Error sending email:", error);
            throw error;
        }
    };
}
