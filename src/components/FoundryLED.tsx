import { Box, Typography } from "@mui/material";

interface StatusLedProps {
    enabled: boolean;
    label?: string;
}

export default function StatusLed({
    enabled,
    label = "Powered by Foundry",
}: StatusLedProps) {
    return (
        <Box
            sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                textAlign: "left",
                width: "fit-content",
            }}
        >
            <Box
                sx={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    border: "2px solid",
                    borderColor: enabled ? "#44ff88" : "#666",
                    backgroundColor: "transparent",
                    transition: "all 250ms ease",
                    boxShadow: enabled
                        ? "0 0 6px rgba(68,255,136,.75)"
                        : "none",
                    flexShrink: 0,
                }}
            />

            <Typography
                variant="caption"
                component="span"
                sx={{
                    color: enabled ? "#44ff88" : "#888",
                    fontWeight: 700,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                    lineHeight: 1,
                }}
            >
                {label}
            </Typography>
        </Box>
    );
}