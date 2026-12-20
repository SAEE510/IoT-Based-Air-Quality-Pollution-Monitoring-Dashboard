const demoReadings = { pm25: 12.4, pm10: 24.8, co2: 418, temp: 22.4, humidity: 48 };
const toast = document.getElementById('toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

const now = new Date();
document.getElementById('todayDate').textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

document.getElementById('exportBtn').addEventListener('click', () => {
  const rows = [['timestamp', 'pm25_ug_m3', 'pm10_ug_m3', 'co2_ppm', 'temperature_c', 'humidity_percent'],
    [now.toISOString(), demoReadings.pm25, demoReadings.pm10, demoReadings.co2, demoReadings.temp, demoReadings.humidity]];
  const csv = rows.map(row => row.join(',')).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'airwatch-demo-readings.csv';
  link.click();
  URL.revokeObjectURL(link.href);
  showToast('Demo readings exported as CSV');
});

const stationDialog = document.getElementById('stationDialog');
document.getElementById('addStation').addEventListener('click', () => stationDialog.showModal());
document.getElementById('saveStation').addEventListener('click', () => {
  const name = document.getElementById('stationName').value.trim();
  stationDialog.close();
  showToast(name ? `${name} added to your setup` : 'Station setup opened');
});

const guideDialog = document.getElementById('guideDialog');
document.getElementById('guideLink').addEventListener('click', event => {
  event.preventDefault();
  guideDialog.showModal();
});

document.getElementById('viewStations').addEventListener('click', () => showToast('All 3 campus stations are online'));
document.getElementById('alertSettings').addEventListener('click', () => showToast('Alert thresholds: PM2.5 > 100 µg/m³ · gas index > 250'));
document.getElementById('rangeButton').addEventListener('click', event => {
  const button = event.currentTarget;
  button.innerHTML = button.textContent.includes('24') ? 'Last 7 days <span>⌄</span>' : 'Last 24 hours <span>⌄</span>';
  showToast('Trend range updated (demo data)');
});
document.querySelectorAll('.map-pin').forEach((pin, index) => {
  pin.addEventListener('click', () => showToast(['Library rooftop · PM2.5 12.1 µg/m³', 'Science building · PM2.5 14.8 µg/m³', 'Central courtyard · PM2.5 10.3 µg/m³'][index]));
});

// Optional MQTT bridge: set window.AIRWATCH_MQTT_URL before app.js to connect.
// Expected topic payload: {"temp":22.4,"hum":48,"gas":418,"pm25":12.4,"pm10":24.8}
if (window.AIRWATCH_MQTT_URL) {
  const script = document.createElement('script');
  script.src = 'https://unpkg.com/mqtt/dist/mqtt.min.js';
  script.onload = () => {
    const client = window.mqtt.connect(window.AIRWATCH_MQTT_URL);
    client.on('connect', () => {
      client.subscribe('airquality/+/data');
      showToast('Connected to MQTT sensor network');
    });
    client.on('message', (_topic, buffer) => {
      try {
        const data = JSON.parse(buffer.toString());
        const set = (id, value, digits = 1) => { if (Number.isFinite(Number(value))) document.getElementById(id).textContent = Number(value).toFixed(digits); };
        set('pm25', data.pm25); set('pm10', data.pm10); set('co2', data.gas, 0); set('temp', data.temp); set('humidity', data.hum, 0);
        const aqi = Math.max(0, Math.min(500, Math.round(Number(data.pm25) * 50 / 15)));
        document.getElementById('aqiValue').textContent = aqi;
      } catch { showToast('Received unreadable sensor data'); }
    });
    client.on('error', () => showToast('MQTT connection error'));
  };
  document.head.appendChild(script);
}
