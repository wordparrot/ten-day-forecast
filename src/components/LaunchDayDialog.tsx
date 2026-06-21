import {
    Dialog,
    DialogTitle,
    DialogContent,
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    DialogActions,
    Button,
} from '@mui/material';

import type { LaunchDay } from '../types/LaunchDay';

/* ---------------------------------- */
/* Local formatting helpers           */
/* ---------------------------------- */

function formatTime(timestamp: number) {
    return new Date(timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatTimeRange(start: number, end: number) {
    return `${formatTime(start)} → ${formatTime(end)}`;
}

/* ---------------------------------- */
/* Component                          */
/* ---------------------------------- */

interface Props {
    open: boolean;
    onClose: () => void;
    day: LaunchDay | null;
}

export function LaunchDayDialog({ open, onClose, day }: Props) {

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="lg"
        >
            <DialogTitle style={{ color: '#000000' }}>
                Daily Breakdown
            </DialogTitle>

            <DialogContent>

                {!day ? (
                    <Typography>No data selected</Typography>
                ) : (
                    <Box>

                        <Typography variant="subtitle1" gutterBottom>
                            Available Demo Times (Assume 4 hours required for demo)
                        </Typography>

                        {day.launchWindows?.length ? (
                            day.launchWindows.map((w, i) => (
                                <Typography key={i}>
                                    {formatTimeRange(w.startTime, w.endTime)}
                                </Typography>
                            ))
                        ) : (
                            <Typography color="error">
                                No valid demo times
                            </Typography>
                        )}

                        <br />

                        <Typography variant="subtitle1" gutterBottom>
                            Hourly Conditions
                        </Typography>

                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Time (Local Timezone)</TableCell>
                                    <TableCell>Wind Speed (knots)</TableCell>
                                    <TableCell>Wave Height (ft)</TableCell>
                                    <TableCell>Precipitation (mm) </TableCell>
                                    <TableCell>Visibility (meters)</TableCell>
                                    <TableCell>Viable</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {day.hourAssessments?.map((h, i) => (
                                    <TableRow
                                        key={i}
                                        sx={{
                                            backgroundColor: h.isViable
                                                ? '#e8f5e9'
                                                : '#ffebee',
                                        }}
                                    >
                                        <TableCell>
                                            {formatTime(h.timestamp)}
                                        </TableCell>

                                        <TableCell>{h.windSpeed}</TableCell>
                                        <TableCell>{h.waveHeight && h.waveHeight.toFixed(2)}</TableCell>
                                        <TableCell>{h.precipitation}</TableCell>
                                        <TableCell>{h.visibility}</TableCell>

                                        <TableCell>
                                            {h.isViable ? 'YES' : 'NO'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                    </Box>
                )}

            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} variant="contained">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
}