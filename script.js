// ===== Configuration =====
const CONFIG_API = '/api/config';
const STATUS_API = '/api/server-status';

// Embedded config for static deployment fallback
const STATIC_CONFIG = {
  "server": {
    "name": "CubynSMP",
    "description": "CubynSMP is an Economy Survival Minecraft server inspired by the gameplay style of DonutSMP. Players earn money, trade items, build bases, and compete with others in a player-driven economy.",
    "ip": "play.cubyn.xyz",
    "port": "25612",
    "discordLink": "https://discord.gg/XaUBr97NUW"
  },
  "features": [
    "Player economy system",
    "Trading system",
    "Survival gameplay",
    "Money grinding and progression",
    "Balanced PvP mechanics"
  ],
  "ranks": [
    {
      "name": "VIP",
      "price": "₱50",
      "duration": "30 days",
      "color": "#FFA500",
      "perks": [
        "2x Homes",
        "10x Concurrent Auctions",
        "/grindstone Command",
        "/disposal Command",
        "/ec Command",
        "/kit Command"
      ]
    },
    {
      "name": "MVP",
      "price": "₱100",
      "duration": "30 days",
      "color": "#87CEEB",
      "perks": [
        "3x Homes",
        "15x Concurrent Auctions",
        "/cartographytable Command",
        "/stonecutter Command",
        "/disposal Command",
        "/craft Command",
        "/grindstone Command",
        "/kit Command"
      ]
    },
    {
      "name": "PRO",
      "price": "₱150",
      "duration": "30 days",
      "color": "linear-gradient(135deg, #FF4500, #FFA500)",
      "perks": [
        "4x Homes",
        "20x Concurrent Auctions",
        "/craft Command",
        "/ec Command",
        "/disposal Command",
        "/stonecutter Command",
        "/grindstone Command",
        "/repair Command",
        "/anvil Command",
        "/cartographytable Command",
        "/kit Command"
      ]
    },
    {
      "name": "ELITE",
      "price": "₱200",
      "duration": "30 days",
      "color": "#FF0000",
      "perks": [
        "5x Homes",
        "25x Concurrent Auctions",
        "/craft Command",
        "/ec Command",
        "/disposal Command",
        "/stonecutter Command",
        "/grindstone Command",
        "/anvil Command",
        "/smithingtable Command",
        "/cartographytable Command",
        "/repair Command",
        "/ptime Command",
        "/kit Command"
      ]
    },
    {
      "name": "LEGEND",
      "price": "₱400",
      "duration": "30 days",
      "color": "linear-gradient(135deg, #FF4500, #FFA500)",
      "perks": [
        "7x Homes",
        "30x Concurrent Auctions",
        "/craft Command",
        "/cartographytable Command",
        "/ec Command",
        "/stonecutter Command",
        "/grindstone Command",
        "/anvil Command",
        "/smithingtable Command",
        "/ptime Command",
        "/pweather Command",
        "/repair Command",
        "/near Command",
        "/kit Command"
      ]
    }
  ]
};

// ===== DOM Elements =====
const elements = {
  serverDescription: document.getElementById('server-description'),
  serverIP: document.getElementById('server-ip'),
  statusIndicator: document.getElementById('status-indicator'),
  statusText: document.getElementById('status-text'),
  statusDot: document.querySelector('.status-dot'),
  playersOnline: document.getElementById('players-online'),
  maxPlayers: document.getElementById('max-players'),
  serverVersion: document.getElementById('server-version'),
  ranksGrid: document.getElementById('ranks-grid'),
  featuresGrid: document.getElementById('features-grid')
};

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
  loadConfig();
  fetchServerStatus();
  setInterval(fetchServerStatus, 30000); // Update every 30 seconds
  initScrollReveal();
  initNavbarScroll();
});

// ===== Scroll Reveal Animation =====
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('active');
        }, index * 100);
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  revealElements.forEach(el => revealObserver.observe(el));
}

// ===== Navbar Scroll Effect =====
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// ===== Load Configuration =====
async function loadConfig() {
  let config = STATIC_CONFIG;
  
  try {
    const response = await fetch(CONFIG_API);
    if (response.ok) {
      config = await response.json();
    }
  } catch (error) {
    console.log('Using static config (API unavailable):', error);
  }
  
  // Update server info
  if (elements.serverDescription) {
    elements.serverDescription.textContent = config.server.description;
  }
  if (elements.serverIP) {
    elements.serverIP.textContent = config.server.ip;
  }
  
  // Render ranks
  renderRanks(config.ranks);
  
  // Render features
  renderFeatures(config.features);
}

// ===== Render Ranks =====
function renderRanks(ranks) {
  if (!elements.ranksGrid) return;
  
  elements.ranksGrid.innerHTML = ranks.map(rank => {
    const rankClass = rank.name.toLowerCase();
    const nameClass = rank.name.toLowerCase();
    
    return `
      <div class="rank-card">
        <div class="rank-header ${rankClass}">
          <div class="rank-name ${nameClass}">${rank.name}</div>
          <div class="rank-price">${rank.price}</div>
          <div class="rank-duration">${rank.duration}</div>
        </div>
        <div class="rank-body">
          <div class="rank-perks-title">Rank Perks:</div>
          <ul class="rank-perks">
            ${rank.perks.map(perk => `<li>${perk}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }).join('');
}

// ===== Render Features =====
function renderFeatures(features) {
  if (!elements.featuresGrid) return;
  
  const featureIcons = ['💰', '🤝', '🏠', '📈', '⚔️'];
  const featureTitles = [
    'Player Economy',
    'Trading System',
    'Survival Gameplay',
    'Progression',
    'Balanced PvP'
  ];
  
  elements.featuresGrid.innerHTML = features.map((feature, index) => `
    <div class="feature-card">
      <div class="feature-icon">${featureIcons[index] || '✨'}</div>
      <h3>${featureTitles[index] || 'Feature'}</h3>
      <p>${feature}</p>
    </div>
  `).join('');
}

// ===== Fetch Server Status =====
async function fetchServerStatus() {
  try {
    // Try backend API first
    const response = await fetch(STATUS_API);
    if (response.ok) {
      const data = await response.json();
      updateStatusUI(data);
      return;
    }
  } catch (error) {
    console.log('Backend API unavailable, trying direct API...');
  }
  
  // Fallback to direct mcstatus.io API
  try {
    const serverIP = STATIC_CONFIG.server.ip;
    const serverPort = STATIC_CONFIG.server.port;
    const response = await fetch(`https://api.mcstatus.io/v2/status/java/${serverIP}:${serverPort}`);
    const data = await response.json();
    
    if (data.online) {
      updateStatusUI({
        online: true,
        players: {
          online: data.players.online,
          max: data.players.max
        },
        version: data.version.name_clean
      });
    } else {
      updateStatusUI({
        online: false,
        players: { online: 0, max: 0 },
        version: 'Unknown'
      });
    }
  } catch (error) {
    console.error('Failed to fetch server status:', error);
    updateStatusUI({
      online: false,
      players: { online: 0, max: 0 },
      version: 'Unknown'
    });
  }
}

// ===== Update Status UI =====
function updateStatusUI(data) {
  if (elements.statusText) {
    elements.statusText.textContent = data.online ? 'Online' : 'Offline';
  }
  
  if (elements.statusDot) {
    elements.statusDot.classList.toggle('online', data.online);
  }
  
  if (elements.playersOnline) {
    elements.playersOnline.textContent = data.players?.online ?? '-';
  }
  
  if (elements.maxPlayers) {
    elements.maxPlayers.textContent = data.players?.max ?? '-';
  }
  
  if (elements.serverVersion) {
    elements.serverVersion.textContent = data.version ?? '-';
  }
}

// ===== Copy IP to Clipboard =====
function copyIP() {
  const ip = elements.serverIP?.textContent || 'play.cubyn.xyz';
  
  navigator.clipboard.writeText(ip).then(() => {
    showToast('Server IP copied to clipboard!');
  }).catch(() => {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = ip;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    showToast('Server IP copied to clipboard!');
  });
}

// ===== Show Toast Notification =====
function showToast(message) {
  // Remove existing toast
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }
  
  // Create new toast
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  // Show toast
  setTimeout(() => toast.classList.add('show'), 10);
  
  // Hide toast after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ===== Mobile Menu Toggle =====
function toggleMobileMenu() {
  const navMenu = document.querySelector('.nav-menu');
  navMenu.classList.toggle('active');
}

// ===== Close mobile menu on link click =====
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.remove('active');
  });
});

// ===== Smooth scroll for anchor links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});
