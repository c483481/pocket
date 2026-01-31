import { AppServiceMap } from "../contract/service.contract";

export class CronModule {
    constructor() {
        console.log("Initiate Cron Job");
    }
    private service!: AppServiceMap;

    init(service: AppServiceMap): void {
        this.service = service;
    }
}

export const cronModule = new CronModule();
