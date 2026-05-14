const statusEl = document.getElementById('status');
const switchCountEl = document.getElementById('switchCount');
const lastEventEl = document.getElementById('lastEvent');
const logContainer = document.getElementById('logContainer');
const clearLogsBtn = document.getElementById('clearLogsBtn');

let switchCount = 0;
let lastTriggered = 0;
const COOLDOWN_MS = 2000; // Prevent duplicate events

// Update monitoring status
function updateStatus(alertMode) {
  if (alertMode) {
    statusEl.textContent = 'Tab Switch Detected';
    statusEl.classList.remove('active');
    statusEl.classList.add('alert');

    setTimeout(() => {
      statusEl.textContent = 'Monitoring Active';
      statusEl.classList.remove('alert');
      statusEl.classList.add('active');
    }, 3000);
  }
}

// Add log to UI
function addLog(data) {
  const empty = logContainer.querySelector('.empty');
  if (empty) {
    empty.remove();
  }

  const item = document.createElement('div');
  item.className = 'log-item';

  item.innerHTML = `
    <strong>⚠️ ${data.event} detected</strong>
    <div>Switch Count: ${data.switch_count}</div>
    <div>${new Date(data.timestamp).toLocaleString()}</div>
  `;

  logContainer.prepend(item);
}

// Send log to backend
async function sendLogToBackend(data) {
  try {
    const response = await fetch('http://localhost:5000/log-tab-switch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error('Failed to save log');
    }

    const result = await response.json();
    console.log('Backend response:', result);
  } catch (error) {
    console.error('Backend error:', error.message);
  }
}

// Handle tab switch event
function handleTabSwitch(eventName) {
  const now = Date.now();

  // Prevent duplicate events
  if (now - lastTriggered < COOLDOWN_MS) {
    return;
  }

  lastTriggered = now;
  switchCount++;

  const logData = {
    tab_switched: true,
    event: eventName,
    switch_count: switchCount,
    timestamp: new Date().toISOString(),
    user_agent: navigator.userAgent,
    platform: navigator.platform
  };

  // Update UI
  switchCountEl.textContent = switchCount;
  lastEventEl.textContent = eventName;

  // Show alert status
  updateStatus(true);

  // Add log to page
  addLog(logData);

  // Send to backend
  sendLogToBackend(logData);

  // Console output
  console.log(logData);
}

// Detect tab switch or minimize
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    handleTabSwitch('visibilitychange');
  }
});

// Detect window blur
window.addEventListener('blur', () => {
  if (!document.hidden) {
    handleTabSwitch('blur');
  }
});

// Detect focus return
window.addEventListener('focus', () => {
  console.log('User returned to the interview tab');
});

// Clear logs from UI only
clearLogsBtn.addEventListener('click', () => {
  logContainer.innerHTML =
    '<p class="empty">No suspicious activity detected.</p>';
});