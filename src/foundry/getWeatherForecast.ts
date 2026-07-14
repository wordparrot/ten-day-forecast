import type { WeatherHour } from "../types/WeatherHour";
import type { OpenMeteoWeatherResponse } from "../types/OpenMeteo";
import type { ForecastLocation } from "../types/ForecastLocation";
import { gulfportConfig } from "./config";
import FoundryClient from "./FoundryClient";

export async function getWeatherForecast(location: ForecastLocation): Promise<WeatherHour[]> {

    const foundryClient = new FoundryClient(gulfportConfig);

    const dataRow = await foundryClient.getLatestState();

    const weatherData: OpenMeteoWeatherResponse = JSON.parse(dataRow.forecast_data);

    const { hourly } = weatherData;

    const result: WeatherHour[] = [];

    for (let i = 0; i < hourly.time.length; i++) {

        result.push({
            timestamp: Date.parse(hourly.time[i]),
            windSpeed: hourly.wind_speed_10m[i],
            precipitation: hourly.precipitation[i],
            visibility: hourly.visibility[i],
        });
    }

    return result;
}