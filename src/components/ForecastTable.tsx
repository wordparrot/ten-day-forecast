import React, { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Box,
    Typography,
    CircularProgress,
    Button,
} from '@mui/material';

import { useForecastPeriod } from '../hooks/useForecastPeriod';
import { ForecastLocationForm } from './ForecastLocationForm';
import type { LocationInput } from './ForecastLocationForm';
import { LaunchDayDialog } from './LaunchDayDialog';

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

    const [forecastLocation, setForecastLocation] = useState<LocationInput>({
        name: 'Gulfport, MS',
        latitude: '30.3674',
        longitude: '-89.0928',
    });

    const [selectedDay, setSelectedDay] = useState<any | null>(null);

    async function handleFetch() {
        await loadForecast(forecastLocation);
    }

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" mt={4}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box>
                <ForecastLocationForm
                    value={forecastLocation}
                    onChange={setForecastLocation}
                    onSubmit={handleFetch}
                    disabled={loading}
                    buttonLabel="Retry Forecast"
                />

                <Typography variant="h6" color="error" mt={2}>
                    Forecast Error - Data could not be retrieved.
                </Typography>
            </Box>
        );
    }

    if (!forecast) {
        return (
            <ForecastLocationForm
                value={forecastLocation}
                onChange={setForecastLocation}
                onSubmit={handleFetch}
            />
        );
    }

    return (
        <Box>
            <ForecastLocationForm
                value={forecastLocation}
                onChange={setForecastLocation}
                onSubmit={handleFetch}
                disabled={loading}
                buttonLabel="Show Forecast"
            />

            <br />

            <TableContainer component={Paper}>
                <Table size="small">

                    <TableHead>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Demo Viable?</TableCell>
                            <TableCell>Intervals Available</TableCell>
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
        </Box>
    );
}