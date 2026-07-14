import type { OpenMeteoMarineResponse } from "../types/OpenMeteo";
import type { MarineHour } from "../types/MarineHour";
import type { ForecastLocation } from "../types/ForecastLocation";
import { gulfportConfig } from "./config";
import FoundryClient from "./FoundryClient";

export async function getMarineForecast(
    location: ForecastLocation,
): Promise<MarineHour[]> {
    const foundryClient = new FoundryClient(gulfportConfig);

    const dataRow = await foundryClient.getLatestState();

    const marineData: OpenMeteoMarineResponse = JSON.parse(dataRow.marine_data);

    const { hourly } = marineData;

    const result: MarineHour[] = [];

    for (let i = 0; i < hourly.time.length; i++) {
        result.push({
            timestamp: Date.parse(hourly.time[i]),
            waveHeight: hourly.wave_height[i],
        });
    }

    return result;
}