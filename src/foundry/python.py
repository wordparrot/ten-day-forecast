from transforms.external.systems import ResolvedSource
import json
import logging
from pandas import DataFrame
from transforms.api import Output, transform_pandas, incremental
from transforms.external.systems import external_systems, Source
from datetime import datetime, timezone
import uuid
from urllib.parse import urlencode

logger = logging.getLogger(__name__)

# Set for location of data being gathered
LOCATION = "Gulfport_MS"
LATITUDE = "30.3674"
LONGITUDE = "-89.0928"

SOURCE_ID_MARINE = "ri.magritte..source.2c63e24f-63b7-48b4-8479-583c970584d2"  # Data Connection RID
SOURCE_ID_FORECAST = "ri.magritte..source.8d3cfd84-c2f9-4102-86ea-86280eb2a7cd"

marine_params = {"forecast_days": 12, "hourly": "wave_height", "latitude": LATITUDE, "longitude": LONGITUDE}
OPENMETEO_ENDPOINT_MARINE = "/v1/marine?" + urlencode(marine_params)

forecast_params = {
    "forecast_days": 12,
    "hourly": "wind_speed_10m,precipitation,visibility",
    "wind_speed_unit": "kn",
    "latitude": LATITUDE,
    "longitude": LONGITUDE,
}
OPENMETEO_ENDPOINT_FORECAST = "/v1/forecast?" + urlencode(forecast_params)


@incremental()
@external_systems(
    openmeteo_marine_connection=Source(SOURCE_ID_MARINE),
    openmeteo_forecast_connection=Source(SOURCE_ID_FORECAST)
)
@transform_pandas(Output("ri.foundry.main.dataset.f2111b4c-c2c0-4e7e-9923-94a914ec925c"))
def compute(openmeteo_marine_connection: ResolvedSource, openmeteo_forecast_connection: ResolvedSource) -> DataFrame:
    try:
        logger.info("Starting Open-Meteo ingestion")

        connection = openmeteo_marine_connection.get_https_connection()
        url = connection.url
        marine_client = connection.get_client()

        logger.info(f"Using Open-Meteo base URL: {url}")
        logger.info(f"Marine endpoint: {OPENMETEO_ENDPOINT_MARINE}")
        logger.info(f"Forecast endpoint: {OPENMETEO_ENDPOINT_FORECAST}")

        # Marine API call
        marine_url = url + OPENMETEO_ENDPOINT_MARINE
        logger.info("Requesting marine forecast")

        response_marine = marine_client.get(marine_url, timeout=10)

        logger.info(f"Marine response status: {response_marine.status_code}")

        response_marine.raise_for_status()

        data_marine = response_marine.json()

        logger.info(f"Marine response keys: {list(data_marine.keys())}")

        response_marine_json = json.dumps(data_marine)

        logger.info(f"Marine payload size: {len(response_marine_json)} characters")

        connection = openmeteo_forecast_connection.get_https_connection()
        url = connection.url
        forecast_client = connection.get_client()

        # Weather API call
        forecast_url = url + OPENMETEO_ENDPOINT_FORECAST
        logger.info("Requesting weather forecast")

        response_forecast = forecast_client.get(forecast_url, timeout=10)

        logger.info(f"Weather response status: {response_forecast.status_code}")

        response_forecast.raise_for_status()

        data_forecast = response_forecast.json()

        logger.info(f"Weather response keys: {list(data_forecast.keys())}")

        response_forecast_json = json.dumps(data_forecast)

        logger.info(f"Weather payload size: {len(response_forecast_json)} characters")

        # Metadata
        iso_timestamp = datetime.now(timezone.utc).isoformat()
        record_id = str(uuid.uuid4())

        logger.info(f"Generated record ID: {record_id}")
        logger.info(f"Ingestion timestamp: {iso_timestamp}")

        rows = [
            {
                "id": record_id,
                "marine_data": response_marine_json,
                "marine_url": marine_url,
                "forecast_data": response_forecast_json,
                "forecast_url": forecast_url,
                "date": iso_timestamp,
                "location": LOCATION,
            }
        ]

        logger.info(f"Creating dataframe with {len(rows)} rows")

        df = DataFrame(rows)

        # Type enforcement
        df["id"] = df["id"].astype("str")
        df["marine_data"] = df["marine_data"].astype("str")
        df["marine_url"] = df["marine_url"].astype("str")
        df["forecast_data"] = df["forecast_data"].astype("str")
        df["forecast_url"] = df["forecast_url"].astype("str")
        df["date"] = df["date"].astype("str")
        df["location"] = df["location"].astype("str")

        logger.info(f"Final dataframe columns: {list(df.columns)}")

        logger.info("Open-Meteo ingestion completed successfully")

        return df

    except Exception:
        logger.exception("Open-Meteo ingestion failed")
        raise
