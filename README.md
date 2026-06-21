# Gulfport Launch Forecast

A simple React + TypeScript application that evaluates demo viability at Gulfport, Mississippi using weather and marine forecast data from Open-Meteo.

The application retrieves forecast data, evaluates launch conditions against predefined rules, and identifies available launch windows during business hours.

## Features

* 10-day forecast outlook
* Launch viability assessment
* Hour-by-hour condition breakdown within demo location business hours
* Gulfport launch site preset

## Technology Stack

* React
* TypeScript
* Vite
* Material UI
* Open-Meteo Weather API
* Open-Meteo Marine API

## Installation

Install dependencies:

```bash
npm install
```

## Running Locally

Start the development server:

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

## Building for Production

```bash
npm run build
```

## Forecast Rules

A forecast hour is considered viable when:

* Wind speed ≤ 15 knots
* Wave height < 4 feet
* Precipitation = 0
* Visibility ≥ 5000 meters

A launch window is generated when the required number of consecutive viable hours are available during business hours.

## Business Hours

Launch windows are evaluated using Central Time (America/Chicago):

* 9:00 AM
* 5:00 PM

## Data Sources

* Open-Meteo Weather Forecast API
* Open-Meteo Marine Forecast API
