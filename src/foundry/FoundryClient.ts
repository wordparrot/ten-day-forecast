import { tableFromIPC } from "apache-arrow";

export interface FoundryClientConfig {
    url: string;
    statusUrl: string;
    resultsUrl: string;
    bearerToken: string;
    rid: string;
    query: string;
}

interface QueryStatusResponse {
    type: string;
    queryId: string;
    message?: string;
}

export interface DatasetRow {
    id: string;
    marine_data: string;
    marine_url: string;
    forecast_data: string;
    forecast_url: string;
    date: string;
}

export class FoundryClient {
    private static readonly POLL_INTERVAL_MS = 1000;
    private static readonly TIMEOUT_MS = 30000;

    constructor(
        private readonly config: FoundryClientConfig
    ) {
        this.config = config;
    }

    public async getLatestState(): Promise<DatasetRow> {
        const queryId = await this.startQuery(this.config.query);

        await this.waitForCompletion(queryId);

        const rows = await this.fetchResults(queryId);

        if (rows.length === 0) {
            throw new Error("Foundry query returned no rows.");
        }

        return rows[0];
    }

    private async startQuery(query: string): Promise<string> {
        const response = await fetch(this.config.url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${this.config.bearerToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                query: query,
            }),
        });

        if (!response.ok) {
            throw new Error(
                `Failed to start Foundry query (${response.status})`,
            );
        }

        const body: QueryStatusResponse = await response.json();

        if (!body.queryId) {
            throw new Error("Foundry did not return a queryId.");
        }

        return body.queryId;
    }

    private async waitForCompletion(queryId: string): Promise<void> {
        const started = Date.now();

        while (true) {
            if (Date.now() - started > FoundryClient.TIMEOUT_MS) {
                throw new Error("Foundry query timed out.");
            }

            const statusUrl = this.config.statusUrl.replace(
                "{queryId}",
                queryId,
            );

            const response = await fetch(statusUrl, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${this.config.bearerToken}`,
                },
            });

            if (!response.ok) {
                throw new Error(
                    `Failed polling Foundry query (${response.status})`,
                );
            }

            const body: QueryStatusResponse = await response.json();

            switch (body.type.toLowerCase()) {
                case "queued":
                case "pending":
                case "running":
                    await this.delay(FoundryClient.POLL_INTERVAL_MS);
                    break;

                case "succeeded":
                case "success":
                    return;

                case "failed":
                case "error":
                    throw new Error(
                        body.message ?? "Foundry query failed.",
                    );

                default:
                    throw new Error(
                        `Unexpected Foundry query status: ${body.type}`,
                    );
            }
        }
    }

    private async fetchResults(queryId: string): Promise<DatasetRow[]> {
        const url = this.config.resultsUrl.replace(
            "{queryId}",
            queryId,
        );

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${this.config.bearerToken}`,
            },
        });

        if (!response.ok) {
            throw new Error(
                `Failed to fetch query results (${response.status})`,
            );
        }

        const buffer = await response.arrayBuffer();

        const table = tableFromIPC(buffer);

        return table
            .toArray()
            .map(row => row.toJSON()) as DatasetRow[];
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

export default FoundryClient;