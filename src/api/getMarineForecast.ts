import type { OpenMeteoMarineResponse } from "../types/OpenMeteo";
import type { MarineHour } from "../types/MarineHour";
import type { ForecastLocation } from "../types/ForecastLocation";

export async function getMarineForecast(
    location: ForecastLocation,
): Promise<MarineHour[]> {

    const url =
        `https://marine-api.open-meteo.com/v1/marine` +
        `?latitude=${location.latitude}` +
        `&longitude=${location.longitude}` +
        `&hourly=wave_height,wind_wave_height,swell_wave_height` + 
        `&forecast_days=12`;

    const res = await fetch(url);

    if (!res.ok) {
        throw new Error(`Marine API failed: ${res.status}`);
    }

    const data: OpenMeteoMarineResponse = await res.json();

    const { hourly } = data;

    const result: MarineHour[] = [];

    for (let i = 0; i < hourly.time.length; i++) {
        result.push({
            timestamp: Date.parse(hourly.time[i]),

            waveHeight: hourly.wave_height[i],

            windWaveHeight: hourly.wind_wave_height[i],

            swellWaveHeight: hourly.swell_wave_height[i],
        });
    }

    return result;
}