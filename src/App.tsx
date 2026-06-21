import {
    AppBar,
    Toolbar,
    Typography,
    Container,
    Box,
} from '@mui/material';

import { ForecastTable } from './components/ForecastTable';

export default function App() {
    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div">
                        10-Day Demo Weather Look Ahead
                    </Typography>
                </Toolbar>
            </AppBar>
            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <ForecastTable />
            </Container>
        </Box>
    );
}
