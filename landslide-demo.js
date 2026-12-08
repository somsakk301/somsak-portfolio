const el = id => document.getElementById(id);
const scenario = el('landslide-scenario');
const commands = document.querySelectorAll('[data-command]');
const readings = {
  normal: { soilRaw: 640, temperature: 28, humidity: 63, distance: 100, rain: false, vibration: false },
  rain: { soilRaw: 450, temperature: 25, humidity: 89, distance: 99, rain: true, vibration: false },
  vibration: { soilRaw: 345, temperature: 25, humidity: 87, distance: 95, rain: true, vibration: true },
  offline: null
};

const messages = {
  th: {
    online: 'อุปกรณ์จำลองเชื่อมต่อ', offline: 'อุปกรณ์จำลองออฟไลน์',
    NORMAL: 'สถานีจำลองทำงานในระดับปกติ', DANGER: 'ตรวจพบสัญญาณผิดปกติในสถานการณ์จำลอง',
    Warning: 'ตรวจพบหลายสัญญาณร่วมกันในสถานการณ์จำลอง', OFFLINE: 'ไม่มีข้อมูลเซนเซอร์ล่าสุด',
    detected: 'ตรวจพบ', clear: 'ปกติ', receiving: 'รับข้อมูล', unavailable: 'ไม่มีข้อมูล',
    humidity: 'ความชื้นอากาศ', change: 'เปลี่ยนไป',
    riskEvent: 'ระดับความเสี่ยง', commandEvent: 'คำสั่งจำลอง',
    SET_BASELINE: 'ตั้งระยะอ้างอิงแล้ว', LED_ON: 'เปิดไฟเตือนจำลองแล้ว', LED_OFF: 'ปิดไฟเตือนจำลองแล้ว',
    ledOn: 'ไฟเตือนจำลองเปิด', ledOff: 'ไฟเตือนจำลองปิด'
  },
  en: {
    online: 'SIMULATED DEVICE ONLINE', offline: 'SIMULATED DEVICE OFFLINE',
    NORMAL: 'The simulated station is operating normally.', DANGER: 'The scenario contains abnormal sensor readings.',
    Warning: 'Multiple signals were detected in this scenario.', OFFLINE: 'No current sensor readings.',
    detected: 'DETECTED', clear: 'NORMAL', receiving: 'RECEIVING', unavailable: 'NO DATA',
    humidity: 'Humidity', change: 'Change',
    riskEvent: 'Risk level', commandEvent: 'Simulated command',
    SET_BASELINE: 'Marker baseline set.', LED_ON: 'Simulated warning LED is on.', LED_OFF: 'Simulated warning LED is off.',
    ledOn: 'Simulated warning LED on', ledOff: 'Simulated warning LED off'
  }
};

let baseline = readings.normal.distance;
let ledOn = false;
let lastRisk;
let lastCommand;
const events = [];

function evaluate(sample) {
  if (!sample) return { risk: 'OFFLINE' };
  // Match the prototype firmware's calibration, movement threshold and risk labels.
  const soil = Math.max(0, Math.min(100, Math.trunc((800 - sample.soilRaw) * 100 / 500)));
  const movementCm = Math.abs(sample.distance - baseline);
  const movement = movementCm >= 3;
  const score = Number(soil >= 60) + Number(soil >= 80) + Number(sample.rain) +
    Number(sample.vibration) + 2 * Number(movement);
  const risk = score >= 4 ? 'Warning' : score >= 2 ? 'DANGER' : 'NORMAL';
  return { soil, movementCm, movement, risk };
}

function addEvent(type, value) {
  events.unshift({ type, value, timestamp: new Date() });
  if (events.length > 8) events.pop();
}

function renderEvents(words, language) {
  const timeFormat = new Intl.DateTimeFormat(language, { timeStyle: 'medium' });
  const rows = events.map(({ type, value, timestamp }) => {
    const row = document.createElement('div');
    row.className = 'event-row';
    const time = document.createElement('time');
    time.className = 'event-time';
    time.dateTime = timestamp.toISOString();
    time.textContent = timeFormat.format(timestamp);
    const detail = document.createElement('span');
    detail.className = 'event-detail';
    detail.textContent = words[type];
    const label = document.createElement('span');
    label.className = ['Warning', 'DANGER', 'OFFLINE'].includes(value) ? 'tag warn' : 'tag';
    label.textContent = value;
    row.append(time, detail, label);
    return row;
  });
  el('eventsList').replaceChildren(...rows);
}

function renderDemo() {
  const language = document.documentElement.lang;
  const words = messages[language];
  const sample = readings[scenario.value];
  const online = Boolean(sample);
  const { risk, soil, movementCm, movement } = evaluate(sample);

  if (lastRisk !== risk) {
    addEvent('riskEvent', risk);
    lastRisk = risk;
  }

  el('riskPanel').className = 'risk-panel ' + risk.toUpperCase();
  el('risk').textContent = risk;
  el('riskDescription').textContent = words[risk];
  el('deviceAlert').classList.toggle('ok', online);
  el('deviceState').textContent = online ? words.online : words.offline;

  el('soil').textContent = online ? soil + ' %' : '—';
  el('soilraw').textContent = online ? sample.soilRaw + ' raw' : '';
  el('soilRawCard').textContent = online ? sample.soilRaw : '—';
  el('temperature').textContent = online ? sample.temperature + ' °C' : '—';
  el('humidity').textContent = online ? words.humidity + ' ' + sample.humidity + ' %' : '';
  el('distance').textContent = online ? sample.distance.toFixed(1) + ' cm' : '—';
  el('movementcm').textContent = online ? words.change + ' ' + movementCm.toFixed(1) + ' cm' : '';

  for (const [id, active] of [['rain', sample?.rain], ['vibration', sample?.vibration], ['movement', movement]]) {
    const node = el(id);
    node.textContent = online ? words[active ? 'detected' : 'clear'] : '—';
    node.classList.toggle('alert', online && active);
    node.classList.toggle('ok', online && !active);
  }

  el('telemetry').textContent = online ? words.receiving : 'OFFLINE';
  el('telemetry').classList.toggle('ok', online);
  el('telemetry').classList.toggle('alert', !online);
  for (const id of ['health-rain', 'health-vibration', 'health-soil', 'health-extra']) {
    el(id).textContent = online ? 'OK' : words.unavailable;
    el(id).classList.toggle('ok', online);
  }

  commands.forEach(button => { button.disabled = !online; });
  el('result').textContent = lastCommand ? words[lastCommand] : '';
  el('ledState').textContent = online ? words[ledOn ? 'ledOn' : 'ledOff'] : words.unavailable;
  renderEvents(words, language);
}

scenario.addEventListener('change', () => {
  lastCommand = undefined;
  renderDemo();
});

commands.forEach(button => {
  button.addEventListener('click', () => {
    const sample = readings[scenario.value];
    if (!sample) return;

    const command = button.dataset.command;
    if (command === 'SET_BASELINE') baseline = sample.distance;
    else ledOn = command === 'LED_ON';

    lastCommand = command;
    addEvent('commandEvent', command);
    renderDemo();
  });
});

const navLinks = document.querySelectorAll('nav a[href^="#"]');
function updateNavigation() {
  const current = window.location.hash || '#overview';
  navLinks.forEach(link => {
    const active = link.hash === current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('hashchange', updateNavigation);
document.addEventListener('portfolio-language-change', renderDemo);
updateNavigation();
renderDemo();
