// Create 'demo types' that carry fixed time window requirements
export const REQUIRED_HOURS = 4;

export interface LaunchWindow {
    startTime: number;
    endTime: number;
}

export interface LaunchDay {
  startTime: number; // Represents UTC timestamp of the starting period
  endTime: number;

  viableWindowStart?: number; // Tells you the start of the viable tine window
  viableWindowEnd?: number; // Tells you the end of the viable time window

  isViable: boolean;
  launchWindows: LaunchWindow[];
  hourAssessments: HourAssessment[];
}

export interface HourAssessment {
  timestamp: number;
  datetime: string;
  isViable: boolean;

  // Weather stats
  windSpeed: number;
  precipitation: number;
  visibility: number;
  weatherCode: number;

  // Marine stats
  waveHeight: number;
  windWaveHeight: number;
  swellWaveHeight: number;
}