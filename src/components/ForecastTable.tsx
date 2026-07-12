import { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    CircularProgress,
    Button,
    Box,
} from '@mui/material';

import { useForecastPeriod } from '../hooks/useForecastPeriod';
import { ForecastLocationForm } from './ForecastLocationForm';
import { LaunchDayDialog } from './LaunchDayDialog';
import type { ForecastLocation } from '../types/ForecastLocation';
import type { LaunchDay } from '../types/LaunchDay';
import { GULFPORT_LOCATION } from '../data/Gulfport';
import FoundryLed from './FoundryLED';

function formatDate(timestamp: number) {
    return new Date(timestamp).toLocaleDateString();
}

export function ForecastTable() {

    const {
        forecast,
        loading,
        error,
        loadForecast,
    } = useForecastPeriod();

    const [forecastLocation, setForecastLocation] = useState<ForecastLocation>(GULFPORT_LOCATION);

    const [selectedDay, setSelectedDay] = useState<LaunchDay | null>(null);

    async function handleFetch() {
        await loadForecast(forecastLocation);
    }

    if (loading) {
        return (
            <CircularProgress />
        );
    }

    if (error) {
        return (
            <>
                <ForecastLocationForm
                    value={forecastLocation}
                    onChange={setForecastLocation}
                    onSubmit={handleFetch}
                    disabled={loading}
                    buttonLabel="Retry Forecast"
                />
                <Typography variant="h6" color="error" style={{ marginTop: '15px' }}>
                    Forecast Error - Data could not be retrieved.
                </Typography>
            </>
        );
    }

    if (!forecast) {
        return (
            <>
                <ForecastLocationForm
                    value={forecastLocation}
                    onChange={setForecastLocation}
                    onSubmit={handleFetch}
                />
                <Box display="flex" justifyContent="center">
                    <FoundryLed enabled={false} />
                </Box>
            </>
        );
    }

    return (
        <>
            <ForecastLocationForm
                value={forecastLocation}
                onChange={setForecastLocation}
                onSubmit={handleFetch}
                disabled={loading}
                buttonLabel="Show Forecast"
            />
            <Box display="flex" justifyContent="flex-start">
                <FoundryLed enabled={true} />
            </Box>
            <br />

            <TableContainer component={Paper}>
                <Table size="small">

                    <TableHead>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Demo Viable?</TableCell>
                            <TableCell>Time Intervals Available</TableCell>
                            <TableCell>Details</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {forecast.days.map((day) => (
                            <TableRow
                                key={day.startTime}
                                sx={{
                                    backgroundColor: day.isViable
                                        ? '#e8f5e9'
                                        : '#ffebee',
                                }}
                            >
                                <TableCell>
                                    {formatDate(day.startTime)}
                                </TableCell>

                                <TableCell>
                                    {day.isViable ? 'YES' : 'NO'}
                                </TableCell>

                                <TableCell>
                                    {day.launchWindows?.length ?? 0}
                                </TableCell>

                                <TableCell>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        onClick={() => setSelectedDay(day)}
                                    >
                                        View
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>

                </Table>
            </TableContainer>

            <LaunchDayDialog
                open={!!selectedDay}
                day={selectedDay}
                onClose={() => setSelectedDay(null)}
            />
        </>
    );
}