import {
    Paper,
    TextField,
    Button,
    Box,
    Typography,
} from '@mui/material';

export interface LocationInput {
    name: string;
    latitude: string;
    longitude: string;
}

interface Props {
    value: LocationInput;
    onChange: (next: LocationInput) => void;
    onSubmit: () => void;
    disabled?: boolean;
    buttonLabel?: string;
}

export function ForecastLocationForm({
    value,
    onChange,
    onSubmit,
    disabled = false,
    buttonLabel = 'Fetch Forecast',
}: Props) {

    function update(field: keyof LocationInput, v: string) {
        onChange({
            ...value,
            [field]: v,
        });
    }

    const canSubmit =
        value.name &&
        value.latitude &&
        value.longitude;

    return (
        <Paper
            elevation={1}
            sx={{
                p: 2,
                backgroundColor: '#fff',
            }}
        >
            <Box display="flex" flexDirection="column" gap={4}>
                <TextField
                    size="small"
                    label="Location Name"
                    value={value.name}
                    onChange={(e) => update('name', e.target.value)}
                    fullWidth
                    style={{ marginBottom: '15px'}}
                />

                <TextField
                    size="small"
                    label="Latitude"
                    value={value.latitude}
                    onChange={(e) => update('latitude', e.target.value)}
                    fullWidth
                    style={{ marginBottom: '15px'}}
                />

                <TextField
                    size="small"
                    label="Longitude"
                    value={value.longitude}
                    onChange={(e) => update('longitude', e.target.value)}
                    fullWidth
                    style={{ marginBottom: '15px'}}
                />

                <Button
                    variant="contained"
                    disabled={!canSubmit || disabled}
                    onClick={onSubmit}
                    fullWidth
                >
                    {buttonLabel}
                </Button>
            </Box>
        </Paper>
    );
}