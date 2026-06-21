import { useCallback, useState } from 'react';
import type { ForecastPeriod } from '../types/ForecastPeriod';
import { buildForecastPeriod } from '../utils/launch';
import type { ForecastLocation } from '../types/ForecastLocation';

export function useForecastPeriod() {
    const [forecast, setForecast] = useState<ForecastPeriod | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadForecast = useCallback(async (
        location: ForecastLocation,
    ) => {

        setLoading(true);
        setError(null);

        try {
            const result = await buildForecastPeriod(
                location,
            );

            setForecast(result);
            return result;

        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unknown error');
            throw e;

        } finally {
            setLoading(false);
        }
    }, []);

    return {
        forecast,
        loading,
        error,
        loadForecast,   // <-- this is your "trigger function"
    };
}