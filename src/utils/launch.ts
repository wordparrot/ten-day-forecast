import type { WeatherHour } from "../types/WeatherHour";
import type { MarineHour } from "../types/MarineHour";
import type {
    HourAssessment,
    LaunchDay,
    LaunchWindow,
} from "../types/LaunchDay";
import type { ForecastLocation } from "../types/ForecastLocation";
import type { ForecastPeriod } from "../types/ForecastPeriod";

// import { getWeatherForecast } from "../api/getWeatherForecast";
// import { getMarineForecast } from "../api/getMarineForecast";
import { getMarineForecast, getWeatherForecast } from '../foundry';
import { REQUIRED_HOURS } from "../types/LaunchDay";

/* ---------------------------------- */
/* Viability Rules                    */
/* ---------------------------------- */

export function calculateLaunchViability(
    weatherHour: WeatherHour,
    marineHour: MarineHour,
): boolean {

    const windSpeedOk = weatherHour.windSpeed <= 15;

    // convert meters → feet
    const waveHeightFeet = marineHour.waveHeight * 3.28084;
    const waveHeightOk = waveHeightFeet < 4;

    const noPrecip = weatherHour.precipitation === 0;

    const visibilityOk = weatherHour.visibility >= 5000;

    return (
        windSpeedOk &&
        waveHeightOk &&
        noPrecip &&
        visibilityOk
    );
}

/* ---------------------------------- */
/* Window detection                  */
/* ---------------------------------- */

function findLaunchWindows(
    hours: HourAssessment[],
    requiredHours: number,
): LaunchWindow[] {

    const windows: LaunchWindow[] = [];

    for (
        let i = 0;
        i <= hours.length - requiredHours;
        i++
    ) {
        const candidate = hours.slice(i, i + requiredHours);

        const isValid = candidate.every(h => h.isViable);

        if (isValid) {
            windows.push({
                startTime: candidate[0].timestamp,
                endTime:
                    candidate[candidate.length - 1].timestamp +
                    60 * 60 * 1000,
            });
        }
    }

    return windows;
}

/* ---------------------------------- */
/* Day builder                        */
/* ---------------------------------- */

function buildLaunchDay(
    dayStart: number,
    hourAssessments: HourAssessment[],
): LaunchDay {

    const windows = findLaunchWindows(
        hourAssessments,
        REQUIRED_HOURS,
    );

    return {
        isViable: windows.length > 0,
        startTime: dayStart,
        endTime:
            hourAssessments.length > 0
                ? hourAssessments[hourAssessments.length - 1].timestamp +
                  60 * 60 * 1000
                : dayStart,
        launchWindows: windows,
        hourAssessments,
    };
}

/* ---------------------------------- */
/* Merge weather + marine           */
/* ---------------------------------- */

function mergeForecasts(
    weatherHours: WeatherHour[],
    marineHours: MarineHour[],
): HourAssessment[] {

    const marineMap = new Map<number, MarineHour>();

    // normalize marine timestamps for fast lookup
    for (const m of marineHours) {
        marineMap.set(m.timestamp, m);
    }

    return weatherHours.map(weatherHour => {
        let marineHour = marineMap.get(weatherHour.timestamp);

        if (!marineHour) {
            const fallback = marineHours.find(m =>
                Math.abs(m.timestamp - weatherHour.timestamp) <= 60 * 60 * 1000
            );
            marineHour = fallback;
        }

        const METERS_TO_FEET = 3.28084;
        const waveHeightFeet =
            marineHour?.waveHeight != null
                ? marineHour.waveHeight * METERS_TO_FEET
                : undefined;


        return {
            ...weatherHour,
            ...(marineHour || {}),

            waveHeight: waveHeightFeet,

            datetime: new Date(weatherHour.timestamp).toISOString(),

            isViable:
                !!marineHour &&
                calculateLaunchViability(weatherHour, marineHour),
        };
    }) as HourAssessment[];
}

/* ---------------------------------- */
/* UTC Day grouping                  */
/* ---------------------------------- */

function groupAssessmentsByDay(
    assessments: HourAssessment[],
): Map<number, HourAssessment[]> {

    const days = new Map<number, HourAssessment[]>();

    for (const a of assessments) {

        const d = new Date(a.timestamp);

        const key = Date.UTC(
            d.getUTCFullYear(),
            d.getUTCMonth(),
            d.getUTCDate(),
        );

        if (!days.has(key)) {
            days.set(key, []);
        }

        days.get(key)!.push(a);
    }

    return days;
}

/* ---------------------------------- */
/* Business hour filter (Central Time)       */
/* ---------------------------------- */

export const centralHourFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "2-digit",
    hour12: false,
});

function filterCentralTimezoneBusinessHours(
    hours: HourAssessment[],
): HourAssessment[] {

    return hours.filter(h => {
        const hour = Number(
            centralHourFormatter.format(new Date(h.timestamp))
        );

        return hour >= 9 && hour < 17;
    });
}

/* ---------------------------------- */
/* Forecast builder                 */
/* ---------------------------------- */

export async function buildForecastPeriod(
    forecastLocation: ForecastLocation,
): Promise<ForecastPeriod> {

    const [weatherHours, marineHours] = await Promise.all([
        getWeatherForecast(forecastLocation),
        getMarineForecast(forecastLocation),
    ]);

    const assessments = mergeForecasts(
        weatherHours,
        marineHours,
    );

    const now = Date.now();

    const futureAssessments = assessments.filter(
        h => h.timestamp >= now,
    );

    const grouped = groupAssessmentsByDay(futureAssessments);

    const days: LaunchDay[] = [];

    for (const [dayKey, dayAssessments] of grouped.entries()) {

        const dayStart = new Date(Number(dayKey));
        dayStart.setUTCHours(0, 0, 0, 0);

        const businessHours = filterCentralTimezoneBusinessHours(dayAssessments);

        days.push(
            buildLaunchDay(
                businessHours[0]?.timestamp ?? dayStart.getTime(),
                businessHours,
            ),
        );
    }

    days.sort((a, b) => a.startTime - b.startTime);

    const limitedDays = days.slice(0, 10);

    return {
        generatedAt: Date.now(),
        days: limitedDays,
    };
}