export interface OpenMeteoWeatherResponse {
    hourly: {
        time: string[];
        wind_speed_10m: number[];
        precipitation: number[];
        visibility: number[];
        weather_code: number[];
    };
}

export interface OpenMeteoMarineResponse {
    hourly: {
        time: string[];
        wave_height: number[];
        wind_wave_height: number[];
        swell_wave_height: number[];
    };
}