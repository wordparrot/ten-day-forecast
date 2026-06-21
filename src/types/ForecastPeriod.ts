import type { LaunchDay } from "./LaunchDay";

export interface ForecastPeriod {
    generatedAt: number;
    days: LaunchDay[];
}