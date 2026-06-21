RESPONSES.md
Decisions summary

1. Queestion 1: Walk us through your decisions.

My implementation focused on turning raw weather + marine hourly forecasts into a calculation of available 'launch windows' windows for a fixed operational region (Gulfport / Central Time).

Assumptions:
1. I want to calculate viability for a demo by assessing each day as a 'launch day'. A viable launch day is defined as having at least one 'launch window', which I define as a time window of 4 consecutive hours of forecasted weather under acceptable parameters.
2. Acceptable parameters for a viable launch window fall under the requirements provided in the take home challenge documentation. For the app they are as follows: Wind speed 15 knots or less, wave height 4 feet or below, precipitation must be 0, and visibility must be at least 5000 meters.
3. Business stakeholders require that launch windows fall within business hours, defined as 9am - 5pm. For the purposes of this exercise, that specifically means 9am - 5pm in Central Time (Chicago). Assessing a day as viable for a demo when weather during business hours is unsuitable would return a false positive.
4. Because we define demo viability for the day as a sliding window of available start times, we can also present multiple windows as scheduling options for the convenience of attendees.
5. The 10-day forecast requirement includes today and the 9 following days, since our app would not want to omit weather information in case the demo were occurring today. That is a bad user experience.

Priorities:
1. I am choosing to write a single page application, leaving out routing, state management solutions, or an excess of other dependencies. Material design components have been added to simplify table and dialog creation.
2. Designing around the concept of 'launch windows' eliminates the grey area that comes with defining a day as 'viable or not viable' when it has a mix of good weather and bad weather. We simply assess whether a time interval exists that is sufficiently large by our definition for all the tasks performed by staff to make a demo work (arrival, setup, demo, and teardown). Should the time prove insufficient for completing the demo, then the solution is to enlarge the required launch window interval, which reduces the number of available times for setting up a demo without creating any bad weather conflicts.
3. The application processes the time of data returned from OpenMeteo as UTC. This data is then filtered to only permit Central Time business hour intervals (since our demo location is Gulfport MS). Within the view layer, it is converted to local time based on browser settings.
4. Weather and Marine data are fetched separately and merged into a single object called 'HourAssessment', which is then evaluated using the calculateLaunchViability function to produce a single boolean value based on parameter requirements (wind speed etc.)
5. Evaluated API output unit types versus project requirement unit types - wind speed was kept as knots, and wave height was converted from meters to feet. Precipitation was in millimeters but any value above 0 is considered unacceptable. Visibility was kept as meters.
5. Separation of concerns - API interactions were put into their own folder. Main business logic was kept in launch.ts within the utils folder. The data for the view layer is generated via the useForecastPeriod hook, which encapsulates API calls and post-processing.

2. How would you evolve this tool?

Here's the version 2.0 improvements that could be made, in order of simple to complex. i would prioritize changes in this order.

At the moment this tool auto-inputs Gulfport, MS and hardcodes the launch windows to Central Time. The tool could expand the supported locations to other sites (Panama City, Norfolk, San Diego) for assessing demo viability by adding a new location (latitude, longitude, and timezone offset are all required for proper calculation). We don't want to support any location and any timezone; presenting these options as a selector of 4 choices would be enough to meet business needs. This type of change is simple and involves the lowest risk and complexity.

In order to expand the usage of this tool to mobile platforms, for example, we would move the business logic of this app to a server with a simple API layer. Then instead of performing API calls directly to OpenMeteo within React, we would instead send just the forecast location data to our API server, which would handle the business logic and then return a simple array of LaunchDay objects for rendering. This could make the data handling platform-agnostic between browser and mobile app. This requires a new resource (server), which makes it moderately complex.

As far as analyzing historical data to predict weather patterns for demo scheduling goes, this requires coordination between several new resources, including additional analytics tools, a persistence layer (database), and a server-side scheduler to automate fetching OpenMeteo data at regular intervals. The existing app is entirely-client side and data is refetched with every page load, so this type of upgrade would involve the greatest amount of complexity.
