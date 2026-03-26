const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const CONFIG_FILE = './config.json';

// Get config
app.get('/api/config', (req, res) => {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load config' });
  }
});

// Update config (admin only)
app.post('/api/config', (req, res) => {
  try {
    const { username, password, config: newConfig } = req.body;
    const currentConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    
    if (username !== currentConfig.admin.username || password !== currentConfig.admin.password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(newConfig, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save config' });
  }
});

// Login endpoint
app.post('/api/login', (req, res) => {
  try {
    const { username, password } = req.body;
    const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    
    if (username === config.admin.username && password === config.admin.password) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Minecraft server status endpoint
app.get('/api/server-status', async (req, res) => {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    const { ip, port } = config.server;
    
    // Using mcstatus.io API
    const response = await fetch(`https://api.mcstatus.io/v2/status/java/${ip}:${port}`);
    const data = await response.json();
    
    if (data.online) {
      res.json({
        online: true,
        players: {
          online: data.players.online,
          max: data.players.max
        },
        version: data.version.name_clean,
        motd: data.motd.clean
      });
    } else {
      res.json({
        online: false,
        players: { online: 0, max: 0 },
        version: 'Unknown',
        motd: 'Server Offline'
      });
    }
  } catch (error) {
    res.json({
      online: false,
      players: { online: 0, max: 0 },
      version: 'Unknown',
      motd: 'Unable to fetch status'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
