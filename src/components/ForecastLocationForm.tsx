import {
    Paper,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';

import type { SelectChangeEvent } from '@mui/material/Select';

import { GULFPORT_LOCATION } from '../data/Gulfport';
import type { ForecastLocation } from '../types/ForecastLocation';

interface Props {
    value: ForecastLocation;
    onChange: (next: ForecastLocation) => void;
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

    function handleLocationChange(
        event: SelectChangeEvent<string>,
    ) {

        switch (event.target.value) {

            case GULFPORT_LOCATION.name:
                onChange(GULFPORT_LOCATION);
                break;

            default:
                onChange(GULFPORT_LOCATION);
        }
    }

    return (
        <Paper
            elevation={1}
            sx={{
                p: 2,
                backgroundColor: '#fff',
            }}
        >
            <FormControl
                fullWidth
                size="small"
            >
                <InputLabel>
                    Launch Site
                </InputLabel>

                <Select
                    label="Launch Site"
                    value={value.name}
                    onChange={handleLocationChange}
                >
                    <MenuItem value={GULFPORT_LOCATION.name}>
                        {GULFPORT_LOCATION.name}
                    </MenuItem>
                </Select>
            </FormControl>

            <Button
                variant="contained"
                disabled={disabled}
                onClick={onSubmit}
                fullWidth
            >
                {buttonLabel}
            </Button>
        </Paper>
    );
}