const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const LOG_FILE = path.join(__dirname, 'logs.json');

// Create logs.json if it does not exist
if (!fs.existsSync(LOG_FILE)) {
  fs.writeFileSync(LOG_FILE, '[]', 'utf8');
  }

// Read logs safely
function readLogs() {
  try {
    const data = fs.readFileSync(LOG_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error('Error reading logs:', error.message);
    return [];
  }
}

// Write logs safely
function writeLogs(logs) {
  fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2), 'utf8');
}
// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Tab Switch Detection Backend Running'
  });
});

// Save a log
app.post('/log-tab-switch', (req, res) => {
  try {
    const logData = req.body;

    if (!logData || !logData.timestamp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid log data'
      });
       }

    const logs = readLogs();
    logs.push(logData);
    writeLogs(logs);

    console.log('Log saved:', logData);

    res.json({
      success: true,
      message: 'Log saved successfully'
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
    }
});

// Get all logs
app.get('/logs', (req, res) => {
  try {
    const logs = readLogs();
    res.json(logs);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to read logs'
    });
  }
});

app.listen(PORT, () => {
  console.log('====================================');
  console.log(' Tab Switch Detection Backend');
  console.log('====================================');
  console.log(` Server running at http://localhost:${PORT}`);
  console.log('====================================');
});