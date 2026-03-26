// ===== Admin Panel JavaScript =====

let currentConfig = null;

// ===== Check Login Status =====
document.addEventListener('DOMContentLoaded', () => {
  if (!sessionStorage.getItem('adminLoggedIn')) {
    window.location.href = 'login.html';
    return;
  }
  
  loadConfig();
});

// ===== Load Configuration =====
async function loadConfig() {
  try {
    const response = await fetch('/api/config');
    currentConfig = await response.json();
    
    // Populate server info
    document.getElementById('server-name').value = currentConfig.server.name;
    document.getElementById('server-description').value = currentConfig.server.description;
    document.getElementById('server-ip').value = currentConfig.server.ip;
    document.getElementById('server-port').value = currentConfig.server.port;
    document.getElementById('discord-link').value = currentConfig.server.discordLink;
    
    // Render features
    renderFeaturesEditor(currentConfig.features);
    
    // Render ranks
    renderRanksEditor(currentConfig.ranks);
    
  } catch (error) {
    console.error('Failed to load config:', error);
    alert('Failed to load configuration. Please refresh the page.');
  }
}

// ===== Render Features Editor =====
function renderFeaturesEditor(features) {
  const container = document.getElementById('features-container');
  container.innerHTML = features.map((feature, index) => `
    <div class="perk-input">
      <input type="text" value="${feature}" id="feature-${index}" placeholder="Feature description">
      <button class="btn-small btn-remove" onclick="removeFeature(${index})">Remove</button>
    </div>
  `).join('');
}

// ===== Add Feature =====
function addFeature() {
  const container = document.getElementById('features-container');
  const index = container.children.length;
  
  const div = document.createElement('div');
  div.className = 'perk-input';
  div.innerHTML = `
    <input type="text" value="" id="feature-${index}" placeholder="Feature description">
    <button class="btn-small btn-remove" onclick="removeFeature(${index})">Remove</button>
  `;
  container.appendChild(div);
}

// ===== Remove Feature =====
function removeFeature(index) {
  const container = document.getElementById('features-container');
  const inputs = container.querySelectorAll('input');
  
  // Rebuild features array
  const features = [];
  inputs.forEach((input, i) => {
    if (i !== index && input.value.trim()) {
      features.push(input.value);
    }
  });
  
  renderFeaturesEditor(features);
}

// ===== Render Ranks Editor =====
function renderRanksEditor(ranks) {
  const container = document.getElementById('ranks-container');
  
  container.innerHTML = ranks.map((rank, rankIndex) => `
    <div class="rank-edit">
      <div class="rank-edit-title">${rank.name} Rank</div>
      <div class="admin-form-group">
        <label>Rank Name</label>
        <input type="text" id="rank-name-${rankIndex}" value="${rank.name}">
      </div>
      <div class="admin-form-group">
        <label>Price</label>
        <input type="text" id="rank-price-${rankIndex}" value="${rank.price}">
      </div>
      <div class="admin-form-group">
        <label>Duration</label>
        <input type="text" id="rank-duration-${rankIndex}" value="${rank.duration}">
      </div>
      <div class="admin-form-group">
        <label>Color (CSS color or gradient)</label>
        <input type="text" id="rank-color-${rankIndex}" value="${rank.color}">
      </div>
      <div class="admin-form-group">
        <label>Perks</label>
        <div id="rank-perks-${rankIndex}">
          ${rank.perks.map((perk, perkIndex) => `
            <div class="perk-input">
              <input type="text" value="${perk}" id="rank-${rankIndex}-perk-${perkIndex}">
              <button class="btn-small btn-remove" onclick="removePerk(${rankIndex}, ${perkIndex})">Remove</button>
            </div>
          `).join('')}
        </div>
        <button class="btn-small btn-add" onclick="addPerk(${rankIndex})" style="margin-top: 10px;">+ Add Perk</button>
      </div>
    </div>
  `).join('');
}

// ===== Add Perk =====
function addPerk(rankIndex) {
  const container = document.getElementById(`rank-perks-${rankIndex}`);
  const perkIndex = container.children.length;
  
  const div = document.createElement('div');
  div.className = 'perk-input';
  div.innerHTML = `
    <input type="text" value="" id="rank-${rankIndex}-perk-${perkIndex}" placeholder="Perk description">
    <button class="btn-small btn-remove" onclick="removePerk(${rankIndex}, ${perkIndex})">Remove</button>
  `;
  container.appendChild(div);
}

// ===== Remove Perk =====
function removePerk(rankIndex, perkIndex) {
  const container = document.getElementById(`rank-perks-${rankIndex}`);
  const inputs = container.querySelectorAll('input');
  
  // Rebuild perks array
  const perks = [];
  inputs.forEach((input, i) => {
    if (i !== perkIndex && input.value.trim()) {
      perks.push(input.value);
    }
  });
  
  // Re-render perks
  container.innerHTML = perks.map((perk, i) => `
    <div class="perk-input">
      <input type="text" value="${perk}" id="rank-${rankIndex}-perk-${i}">
      <button class="btn-small btn-remove" onclick="removePerk(${rankIndex}, ${i})">Remove</button>
    </div>
  `).join('');
}

// ===== Save Configuration =====
async function saveConfig() {
  const saveBtn = document.querySelector('.btn-save');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';
  
  try {
    // Build new config from form values
    const newConfig = {
      server: {
        name: document.getElementById('server-name').value,
        description: document.getElementById('server-description').value,
        ip: document.getElementById('server-ip').value,
        port: document.getElementById('server-port').value,
        discordLink: document.getElementById('discord-link').value
      },
      features: [],
      ranks: [],
      admin: currentConfig.admin
    };
    
    // Get features
    const featureInputs = document.querySelectorAll('#features-container input');
    featureInputs.forEach(input => {
      if (input.value.trim()) {
        newConfig.features.push(input.value.trim());
      }
    });
    
    // Get ranks
    const rankNames = ['VIP', 'MVP', 'PRO', 'ELITE', 'LEGEND'];
    rankNames.forEach((rankName, rankIndex) => {
      const perksContainer = document.getElementById(`rank-perks-${rankIndex}`);
      const perks = [];
      
      if (perksContainer) {
        const perkInputs = perksContainer.querySelectorAll('input');
        perkInputs.forEach(input => {
          if (input.value.trim()) {
            perks.push(input.value.trim());
          }
        });
      }
      
      newConfig.ranks.push({
        name: document.getElementById(`rank-name-${rankIndex}`)?.value || rankName,
        price: document.getElementById(`rank-price-${rankIndex}`)?.value || '₱0',
        duration: document.getElementById(`rank-duration-${rankIndex}`)?.value || '30 days',
        color: document.getElementById(`rank-color-${rankIndex}`)?.value || '#ffffff',
        perks: perks
      });
    });
    
    // Send to server
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: currentConfig.admin.username,
        password: currentConfig.admin.password,
        config: newConfig
      })
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      showSuccessMessage();
      currentConfig = newConfig;
    } else {
      alert(data.error || 'Failed to save changes');
    }
  } catch (error) {
    console.error('Failed to save config:', error);
    alert('Failed to save changes. Please try again.');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Changes';
  }
}

// ===== Show Success Message =====
function showSuccessMessage() {
  const message = document.getElementById('success-message');
  message.classList.add('show');
  
  setTimeout(() => {
    message.classList.remove('show');
  }, 3000);
}

// ===== Logout =====
function logout() {
  sessionStorage.removeItem('adminLoggedIn');
  window.location.href = 'login.html';
}
