# IoT-Based Air Quality & Pollution Monitoring Dashboard

Airwatch is a web dashboard prototype for an IoT air quality monitoring network. It brings station status, pollutant readings, trends, and alert context into one responsive view.

> **Prototype notice:** The dashboard uses sample readings unless you configure an MQTT connection. It is not a certified monitoring or emergency alert system.

## Features

- PM2.5 and PM10 readings with guideline references
- MQ-135 gas sensor signal displayed as a **gas index**
- Temperature and humidity readings
- Campus station overview, network status, and recent alert examples
- Pollutant trend visualization
- CSV export of the displayed sample readings
- Responsive layout for desktop and mobile
- Optional MQTT over WebSockets bridge for incoming sensor messages

## System architecture

```text
MQ-135 / SDS011 or PMS5003 / DHT22
                 ↓
       ESP32 sensor station
                 ↓ Wi-Fi + MQTT
        MQTT broker / cloud
                 ↓
     Airwatch web dashboard
       trends and alerts
```

The project plan uses an ESP32 with an MQ-135 gas sensor, an SDS011 or PMS5003 particulate sensor, and a DHT22 temperature and humidity sensor. The ESP32 publishes readings as JSON to an MQTT topic such as `airquality/node1/data`.

## Run locally

This is a static web app with no build step. Open `index.html` in a browser, or serve the folder with any static web server. For example, with Python installed:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## MQTT connection (optional)

The dashboard can subscribe to MQTT over WebSockets when `window.AIRWATCH_MQTT_URL` is defined before `app.js` loads. Set it to your broker's WebSocket URL, for example `wss://your-broker.example:8084/mqtt`, and configure the broker to allow the browser client to connect and subscribe.

The dashboard subscribes to `airquality/+/data`. Messages should use this shape:

```json
{
  "temp": 22.4,
  "hum": 48,
  "gas": 418,
  "pm25": 12.4,
  "pm10": 24.8
}
```

`gas` is rendered as an MQ-135 gas index, not as calibrated CO₂ ppm. The MQ-135 responds to multiple gases and needs appropriate calibration for meaningful concentration estimates. The MQTT bridge currently updates the headline readings; historical charts and alert delivery are still prototype UI.

## Example ESP32 wiring

| Component | Connection |
| --- | --- |
| MQ-135 analog output | ESP32 GPIO 34 (ADC) |
| DHT22 data | ESP32 GPIO 4 (with 10 kΩ pull-up) |
| SDS011 TX | ESP32 GPIO 16 (RX2) |
| SDS011 RX | ESP32 GPIO 17 (TX2) |
| Sensor power and ground | Follow each sensor board's voltage requirements and share ground |

Check the exact sensor module specifications before wiring. In particular, protect ESP32 inputs from signals above their supported voltage.

## Project structure

```text
index.html   Dashboard markup
styles.css   Responsive visual styling
app.js       UI interactions, CSV export, optional MQTT bridge
```

## Limitations and next steps

- Sample readings are illustrative and are not live measurements.
- AQI presentation is a prototype; regulatory AQI calculations depend on the chosen jurisdiction and pollutant averaging period.
- Notifications, cloud storage, authentication, and multi-node historical analytics need a backend integration.
- Use calibrated reference instruments and validate sensor placement before drawing health or compliance conclusions.

## License

No license has been specified yet. Add a `LICENSE` file if you want to define reuse terms.

## Project structure

```text
.
├── index.html                         # Dashboard page
├── styles.css                         # Responsive dashboard styling
├── app.js                             # Dashboard interactions and MQTT bridge
├── README.md                          # Project documentation
└── screenshots/
    ├── dashboard-overview.png         # Dashboard overview
    └── dashboard-stations-and-alerts.png # Trends, stations, and alerts
```

## Dashboard screenshots

### Overview

![Airwatch dashboard overview](screenshots/dashboard-overview.png)

### Trends, stations, and alerts

![Airwatch pollutant trends, monitoring stations, and alerts](screenshots/dashboard-stations-and-alerts.png)
