export interface OpenMeteoWeatherResponse {
    hourly: {
        time: string[];
        wind_speed_10m: number[];
        precipitation: number[];
        visibility: number[];
    };
}

export interface OpenMeteoMarineResponse {
    hourly: {
        time: string[];
        wave_height: number[];
    };
}