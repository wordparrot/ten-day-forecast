import type { WeatherHour } from "../types/WeatherHour";
import type { OpenMeteoWeatherResponse } from "../types/OpenMeteo";
import type { ForecastLocation } from "../types/ForecastLocation";

export async function getWeatherForecast(location: ForecastLocation): Promise<WeatherHour[]> {

    const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${location.latitude}` +
        `&longitude=${location.longitude}` +
        `&hourly=wind_speed_10m,precipitation,visibility,weather_code` +
        `&wind_speed_unit=kn` + 
        `&forecast_days=12`;

    const res = await fetch(url);

    if (!res.ok) {
        throw new Error(`Weather API failed: ${res.status}`);
    }

    const data: OpenMeteoWeatherResponse = await res.json();

    const { hourly } = data;

    const result: WeatherHour[] = [];

    for (let i = 0; i < hourly.time.length; i++) {

        result.push({
            timestamp: Date.parse(hourly.time[i]),

            windSpeed: hourly.wind_speed_10m[i],

            precipitation: hourly.precipitation[i],

            visibility: hourly.visibility[i],

            weatherCode: hourly.weather_code[i],
        });
    }

    return result;
}