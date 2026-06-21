export const REQUIRED_HOURS = 4;

export interface LaunchWindow {
  startTime: number;
  endTime: number;
}

export interface LaunchDay {
  startTime: number;
  endTime: number;

  viableWindowStart?: number;
  viableWindowEnd?: number;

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

  // Marine stats
  waveHeight: number;
}