// SmartSpace Copilot Application Controller

let map;
let mapMarkers = [];
let routeLines = [];
let heatmapCircles = [];
let currentJSONResponse = null;
let activeTab = "matchmaker";

// Multimodal States
let mockImagesSelected = [];
let isRecording = false;
let voiceRecordTimeout;

// 1. INITIALIZE LEAFLET MAP
function initMap() {
  // Center on Delhi NCR
  map = L.map('map-container').setView([28.56, 77.20], 11);

  // CartoDB Dark Matter tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 20
  }).addTo(map);
}

// 2. TAB SWITCHING
function switchTab(tabId) {
  activeTab = tabId;
  
  // Update Buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.getElementById(`tab-${tabId}`).classList.add('active');

  // Update Panel contents
  document.querySelectorAll('.panel-content').forEach(content => {
    content.classList.remove('active');
  });
  document.getElementById(`content-${tabId}`).classList.add('active');

  // Clear map markers or update focus area when swapping modes
  clearMapLayers();
  
  if (tabId === "market") {
    triggerMarketAnalysis();
  } else if (tabId === "matchmaker") {
    triggerLifestyleMatchmaker();
  } else if (tabId === "listing") {
    renderListingWorkspace();
  }
}

function clearMapLayers() {
  mapMarkers.forEach(m => map.removeLayer(m));
  mapMarkers = [];
  routeLines.forEach(l => map.removeLayer(l));
  routeLines = [];
  heatmapCircles.forEach(c => map.removeLayer(c));
  heatmapCircles = [];
}

// 3. UPDATE AI AGENT STATUS DOTS
function setAgentStatus(activeAgents) {
  const allAgents = ["orchestrator", "lifestyle", "commute", "market", "listing", "validation"];
  allAgents.forEach(agent => {
    const dot = document.getElementById(`dot-${agent}`);
    if (activeAgents.includes(agent)) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

// 4. ANIMATED LOG WRITING
function streamLogs(logs, callback) {
  const terminal = document.getElementById('ai-logs-terminal');
  terminal.innerHTML = "";
  let index = 0;

  function printNextLog() {
    if (index < logs.length) {
      const log = logs[index];
      const div = document.createElement('div');
      div.className = "ai-log-entry";
      div.innerHTML = `<span class="ai-log-agent">[${log.agent}]</span> ${log.message}`;
      terminal.appendChild(div);
      terminal.scrollTop = terminal.scrollHeight;
      index++;
      setTimeout(printNextLog, 250); // Slow log streaming simulation
    } else if (callback) {
      callback();
    }
  }

  printNextLog();
}

// 5. TRIGGER LIFESTYLE MATCHMAKER
function triggerLifestyleMatchmaker() {
  clearMapLayers();
  
  // Set headers active
  setAgentStatus(["orchestrator", "lifestyle", "commute", "market", "validation"]);

  // Collect parameters
  const officeHub = document.getElementById('office-hub').value;
  const budget = parseFloat(document.getElementById('budget').value) || Infinity;
  const commuteTolerance = parseInt(document.getElementById('commute-tolerance').value);
  
  // Checked tags
  const tags = [];
  if (document.getElementById('tag-nightlife').checked) tags.push("nightlife");
  if (document.getElementById('tag-family').checked) tags.push("family");
  if (document.getElementById('tag-hybrid').checked) tags.push("hybrid_work");
  if (document.getElementById('tag-green').checked) tags.push("green_spaces");
  if (document.getElementById('tag-walkable').checked) tags.push("walkability");
  if (document.getElementById('tag-pet').checked) tags.push("pet_friendly");

  // Checked amenities
  const amenities = [];
  if (document.getElementById('am-internet').checked) amenities.push("High-speed Internet");
  if (document.getElementById('am-backup').checked) amenities.push("Power Backup");
  if (document.getElementById('am-gym').checked) amenities.push("Gym");
  if (document.getElementById('am-security').checked) amenities.push("24/7 Security");

  const inputs = { officeHub, budget, commuteTolerance, lifestyleTags: tags, amenities };

  // Trigger local orchestrator
  const response = SmartSpaceAgents.processQuery("lifestyle_matchmaking", inputs);
  currentJSONResponse = response;

  document.getElementById('results-headline').innerText = "Top Lifestyle Matches";

  // Stream logs dynamically
  streamLogs(SmartSpaceAgents.executionLogs, () => {
    renderMatchmakerResults(response, officeHub);
  });
}

function renderMatchmakerResults(response, officeHubKey) {
  const propertyList = document.getElementById('property-list');
  const alertContainer = document.getElementById('validation-alerts');
  const trustIndicator = document.getElementById('trust-indicator');
  
  propertyList.innerHTML = "";
  alertContainer.innerHTML = "";

  // Set trust score
  trustIndicator.innerText = `Trust Score: ${response.confidence_score}%`;
  if (response.confidence_score < 70) {
    trustIndicator.className = "feature-pill active";
    trustIndicator.style.background = "rgba(244, 63, 94, 0.15)";
    trustIndicator.style.color = "var(--accent-rose)";
    trustIndicator.style.borderColor = "var(--accent-rose)";
  } else {
    trustIndicator.className = "feature-pill active";
    trustIndicator.style.background = "rgba(16, 185, 129, 0.15)";
    trustIndicator.style.color = "var(--accent-emerald)";
    trustIndicator.style.borderColor = "var(--accent-emerald)";
  }

  // Draw alerts
  if (response.warnings.length === 0) {
    alertContainer.innerHTML = `<div class="alert-box alert-info">All requirements verified. No contradictions detected by the Validation Agent.</div>`;
  } else {
    response.warnings.forEach(warn => {
      const box = document.createElement('div');
      box.className = "alert-box alert-warning";
      box.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-top:2px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                       <span>${warn}</span>`;
      alertContainer.appendChild(box);
    });
  }

  if (response.status === "failed") {
    propertyList.innerHTML = `<div style="text-align:center; padding: 40px 10px; color: var(--text-secondary);">
      <p style="font-weight:bold; margin-bottom: 8px;">No suitable matches found.</p>
      <p style="font-size:12px;">The system validation model flagged strict budget limitations. Try easing your price or commute filters.</p>
    </div>`;
    return;
  }

  // Draw office hub pin
  const hub = OFFICE_HUBS[officeHubKey];
  if (hub) {
    const hubMarker = L.marker([hub.lat, hub.lng], {
      icon: L.divIcon({
        className: 'office-pin',
        html: `<div style="background:var(--accent-emerald); width:14px; height:14px; border-radius:50%; border:3px solid white; box-shadow:0 0 10px var(--accent-emerald);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      })
    }).addTo(map);
    
    hubMarker.bindPopup(`<b style="font-family:var(--font-display);">${hub.name}</b><br><span style="font-size:11px; color:#cbd5e1;">Target Destination</span>`, {
      className: 'custom-office-popup'
    });
    mapMarkers.push(hubMarker);

    // Draw circular compatibility heatmap rings around office hub representing 5km buffers
    const circle1 = L.circle([hub.lat, hub.lng], {
      color: 'rgba(59, 130, 246, 0.15)',
      fillColor: '#3b82f6',
      fillOpacity: 0.05,
      radius: 4000
    }).addTo(map);
    heatmapCircles.push(circle1);
  }

  // Render properties
  response.recommendations.forEach((rec, idx) => {
    const prop = rec.property;
    const isHighMatch = rec.scores.overall >= 80;

    // Card element
    const card = document.createElement('div');
    card.className = `property-card ${idx === 0 ? 'selected' : ''}`;
    card.id = `card-${prop.id}`;
    card.onclick = () => selectProperty(prop.id, [prop.lat, prop.lng]);

    // Features tags HTML
    const featuresHTML = prop.lifestyleTags.map(tag => 
      `<span class="feature-pill active">${tag.replace('_', ' ')}</span>`
    ).join('') + prop.amenities.slice(0, 3).map(am => 
      `<span class="feature-pill">${am}</span>`
    ).join('');

    card.innerHTML = `
      <div class="score-badge ${isHighMatch ? 'high' : ''}">${rec.scores.overall}%</div>
      <div class="property-image-container">
        <img src="${prop.image}" alt="${prop.title}">
      </div>
      <div class="property-details">
        <div>
          <div class="prop-header">
            <h3 class="prop-title">${prop.title}</h3>
            <span class="prop-rent">₹${prop.rent.toLocaleString()}/mo</span>
          </div>
          <div class="prop-locality">${LOCALITY_STATS[prop.locality].name} • Metro: ${prop.metroDistanceKm} km • Safety: ${prop.safetyRating}/5</div>
          <div class="prop-specs">
            <span>🛏️ ${prop.bedrooms} BHK</span>
            <span>⏱️ Est. Commute: ${rec.commute.estimatedMins} mins</span>
          </div>
        </div>
        <div class="prop-features">${featuresHTML}</div>
        <div class="why-recommended-box">
          <strong>AI Insight:</strong> ${rec.whyRecommended}
        </div>
      </div>
    `;
    propertyList.appendChild(card);

    // Add map markers
    const propMarker = L.marker([prop.lat, prop.lng], {
      icon: L.divIcon({
        className: 'prop-pin',
        html: `<div style="background:var(--accent-blue); width:12px; height:12px; border-radius:50%; border:2px solid white; box-shadow:0 0 8px var(--accent-blue); display:flex; align-items:center; justify-content:center; color:white; font-size:8px; font-weight:bold;">${idx + 1}</div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      })
    }).addTo(map);

    propMarker.bindPopup(`
      <div style="font-family:var(--font-body); color:var(--text-primary);">
        <h4 style="font-family:var(--font-display); font-weight:700; margin-bottom:4px;">${prop.title}</h4>
        <span style="color:var(--accent-emerald); font-weight:800; font-size:13px;">₹${prop.rent.toLocaleString()}/mo</span>
        <div style="font-size:11px; margin-top:4px;">Commute: ~${rec.commute.estimatedMins} mins</div>
      </div>
    `, { className: 'custom-prop-popup' });
    mapMarkers.push(propMarker);

    // Draw route lines connecting to hub
    if (hub) {
      const routeLine = L.polyline([[prop.lat, prop.lng], [hub.lat, hub.lng]], {
        color: idx === 0 ? 'var(--accent-blue)' : 'rgba(255, 255, 255, 0.25)',
        weight: idx === 0 ? 3.5 : 2,
        dashArray: idx === 0 ? '6, 6' : '3, 6',
        opacity: 0.8
      }).addTo(map);
      routeLines.push(routeLine);
    }
  });

  // Fit bounds to display both office and properties
  const allCoordinates = response.recommendations.map(r => [r.property.lat, r.property.lng]);
  if (hub) allCoordinates.push([hub.lat, hub.lng]);
  if (allCoordinates.length > 0) {
    map.fitBounds(allCoordinates, { padding: [40, 40] });
  }

  // Draw side-by-side comparison tables if we have multiple recommendations
  if (response.recommendations.length >= 2) {
    renderComparisonTable(response.recommendations.slice(0, 3));
  }
}

function selectProperty(propId, coords) {
  // Highlight card
  document.querySelectorAll('.property-card').forEach(card => {
    card.classList.remove('selected');
  });
  const selectedCard = document.getElementById(`card-${propId}`);
  if (selectedCard) selectedCard.classList.add('selected');

  // Highlight route line & center map
  map.panTo(coords);
}

// 6. MULTIMODAL LISTING BUILDER WIDGET LOGIC
function renderListingWorkspace() {
  const previews = document.getElementById('image-previews');
  previews.innerHTML = `
    <div class="tag-label" style="flex-direction:column; padding:12px; cursor:pointer;" onclick="selectMockImage('blurry')">
      <img src="https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=150&q=40" style="width:100%; border-radius:4px; margin-bottom:6px; filter:blur(1px); aspect-ratio:4/3; object-fit:cover;">
      <span style="font-size:9px;">blurry_room.jpg</span>
    </div>
    <div class="tag-label" style="flex-direction:column; padding:12px; cursor:pointer;" onclick="selectMockImage('clear_balcony')">
      <img src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=150&q=80" style="width:100%; border-radius:4px; margin-bottom:6px; aspect-ratio:4/3; object-fit:cover;">
      <span style="font-size:9px;">balcony_view.jpg</span>
    </div>
    <div class="tag-label" style="flex-direction:column; padding:12px; cursor:pointer;" onclick="selectMockImage('clear_exterior')">
      <img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=150&q=80" style="width:100%; border-radius:4px; margin-bottom:6px; aspect-ratio:4/3; object-fit:cover;">
      <span style="font-size:9px;">flat_exterior.jpg</span>
    </div>
  `;
}

function selectMockImage(type) {
  const existing = mockImagesSelected.findIndex(item => item.id === type);
  if (existing >= 0) {
    mockImagesSelected.splice(existing, 1);
  } else {
    let name = "balcony_view.jpg";
    if (type === "blurry") name = "blurry_room.jpg";
    if (type === "clear_exterior") name = "flat_exterior.jpg";
    mockImagesSelected.push({ id: type, name });
  }

  // Highlight preview selection
  const labels = document.getElementById('image-previews').children;
  if (type === "blurry") labels[0].style.borderColor = existing >= 0 ? "var(--border-color)" : "var(--accent-rose)";
  if (type === "clear_balcony") labels[1].style.borderColor = existing >= 0 ? "var(--border-color)" : "var(--accent-blue)";
  if (type === "clear_exterior") labels[2].style.borderColor = existing >= 0 ? "var(--border-color)" : "var(--accent-blue)";
}

function toggleVoiceRecording() {
  const recordBtn = document.getElementById('record-btn');
  const waveform = document.getElementById('voice-waveform');
  const status = document.getElementById('voice-status');
  const textbox = document.getElementById('listing-text');

  if (isRecording) {
    // Stop recording
    clearTimeout(voiceRecordTimeout);
    isRecording = false;
    recordBtn.classList.remove('recording');
    waveform.classList.remove('active');
    status.innerText = "Transcribing voice notes...";
    
    // Simulate speech to text transcription insertion
    setTimeout(() => {
      textbox.value = "saket mein flat hai, paas mein metro hai aur 25 hazaar rent hai. do bedroom flat with power backup and wifi chalta hai.";
      status.innerText = "Transcribed voice note successfully (Hindi/English normalized).";
    }, 1000);
  } else {
    // Start recording
    isRecording = true;
    recordBtn.classList.add('recording');
    waveform.classList.add('active');
    status.innerText = "Recording... Speak in Hindi or English (Auto transcribing in 3s)";

    voiceRecordTimeout = setTimeout(() => {
      toggleVoiceRecording();
    }, 3000);
  }
}

function simulateImageUpload() {
  // Simulates selecting clear images automatically
  selectMockImage('clear_balcony');
  alert("Successfully parsed: balcony_view.jpg uploaded.");
}

function triggerListingBuilder() {
  clearMapLayers();
  setAgentStatus(["orchestrator", "listing", "validation"]);

  const textDesc = document.getElementById('listing-text').value;
  const inputs = {
    text: textDesc,
    images: mockImagesSelected
  };

  const response = SmartSpaceAgents.processQuery("listing_generation", inputs);
  currentJSONResponse = response;

  document.getElementById('results-headline').innerText = "AI Constructed Listing Profile";

  streamLogs(SmartSpaceAgents.executionLogs, () => {
    renderListingResults(response);
  });
}

function renderListingResults(response) {
  const propertyList = document.getElementById('property-list');
  const alertContainer = document.getElementById('validation-alerts');
  const trustIndicator = document.getElementById('trust-indicator');
  
  propertyList.innerHTML = "";
  alertContainer.innerHTML = "";

  trustIndicator.innerText = `Trust Score: ${response.confidence_score}%`;
  if (response.confidence_score < 70) {
    trustIndicator.style.background = "rgba(244, 63, 94, 0.15)";
    trustIndicator.style.color = "var(--accent-rose)";
  } else {
    trustIndicator.style.background = "rgba(16, 185, 129, 0.15)";
    trustIndicator.style.color = "var(--accent-emerald)";
  }

  // Draw warnings
  if (response.warnings.length > 0) {
    response.warnings.forEach(warn => {
      const box = document.createElement('div');
      box.className = "alert-box alert-warning";
      box.innerHTML = `<span>⚠️ ${warn}</span>`;
      alertContainer.appendChild(box);
    });
  }

  if (response.missing_information.length > 0) {
    const box = document.createElement('div');
    box.className = "alert-box alert-warning";
    box.style.borderColor = "var(--accent-amber)";
    box.innerHTML = `<span><b>Missing Info:</b> [${response.missing_information.join(', ')}]. Please provide these fields to increase listing compliance.</span>`;
    alertContainer.appendChild(box);
  }

  const listing = response.recommendations[0];
  const card = document.createElement('div');
  card.className = "property-card selected";
  
  // Custom mock image for rendering builder
  const mockListingImage = mockImagesSelected.length > 0 && mockImagesSelected[0].id === 'blurry'
    ? 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=400&q=40'
    : 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=400&q=80';

  const amHTML = listing.amenities.map(am => `<span class="feature-pill active">${am}</span>`).join('');

  card.innerHTML = `
    <div class="property-image-container">
      <img src="${mockListingImage}" alt="Listing Preview">
    </div>
    <div class="property-details">
      <div>
        <div class="prop-header">
          <h3 class="prop-title">${listing.title}</h3>
          <span class="prop-rent">${listing.suggestedPricingRange}</span>
        </div>
        <div class="prop-locality">Locality: ${listing.locality} • Image Quality: ${listing.imageConfidenceScore}%</div>
        <p style="font-size:12px; margin-top:8px; line-height:1.4; color:var(--text-secondary);">${listing.description}</p>
      </div>
      <div class="prop-features" style="margin-top:10px;">${amHTML}</div>
    </div>
  `;
  propertyList.appendChild(card);
}

// 7. TRIGGER MARKET ANALYSIS
function triggerMarketAnalysis() {
  clearMapLayers();
  setAgentStatus(["orchestrator", "market"]);

  const localityKey = document.getElementById('market-locality').value;
  const inputs = { locality: localityKey };

  const response = SmartSpaceAgents.processQuery("market_analysis", inputs);
  currentJSONResponse = response;

  document.getElementById('results-headline').innerText = `${LOCALITY_STATS[localityKey].name} Market Overview`;

  streamLogs(SmartSpaceAgents.executionLogs, () => {
    renderMarketResults(response, localityKey);
  });
}

function renderMarketResults(response, localityKey) {
  const propertyList = document.getElementById('property-list');
  const alertContainer = document.getElementById('validation-alerts');
  const statsBox = document.getElementById('locality-stats-box');
  
  propertyList.innerHTML = "";
  alertContainer.innerHTML = "";
  
  const stats = LOCALITY_STATS[localityKey];

  // Draw market cards details
  statsBox.innerHTML = `
    <h3 style="font-family:var(--font-display); font-size:14px; margin-bottom:8px; font-weight:700; color:var(--text-primary);">${stats.name} Analytics</h3>
    <p style="font-size:11.5px; color:var(--text-secondary); line-height:1.4; margin-bottom:12px;">${stats.description}</p>
    
    <div class="radar-row"><span class="radar-label">Avg Rent</span><span class="radar-val" style="color:var(--accent-emerald);">₹${stats.avgRent.toLocaleString()}</span></div>
    
    <div class="radar-row">
      <span class="radar-label">Investment</span>
      <div class="radar-bar-container"><div class="radar-bar" style="width:${stats.investmentScore}%; background:var(--accent-blue);"></div></div>
      <span class="radar-val">${stats.investmentScore}</span>
    </div>
    
    <div class="radar-row">
      <span class="radar-label">Livability</span>
      <div class="radar-bar-container"><div class="radar-bar" style="width:${stats.livabilityScore}%; background:var(--accent-emerald);"></div></div>
      <span class="radar-val">${stats.livabilityScore}</span>
    </div>
    
    <div class="radar-row">
      <span class="radar-label">Walkability</span>
      <div class="radar-bar-container"><div class="radar-bar" style="width:${stats.walkabilityScore}%; background:var(--accent-amber);"></div></div>
      <span class="radar-val">${stats.walkabilityScore}</span>
    </div>
  `;

  // Render locality properties inside card listings
  const localProps = PROPERTIES.filter(p => p.locality === localityKey);
  if (localProps.length === 0) {
    propertyList.innerHTML = `<div style="text-align:center; padding: 40px 10px; color: var(--text-secondary); font-size:12px;">No listed properties in database for ${stats.name} yet.</div>`;
  } else {
    localProps.forEach(prop => {
      const card = document.createElement('div');
      card.className = "property-card";
      card.onclick = () => selectProperty(prop.id, [prop.lat, prop.lng]);
      
      const featuresHTML = prop.lifestyleTags.map(tag => 
        `<span class="feature-pill active">${tag.replace('_', ' ')}</span>`
      ).join('') + prop.amenities.slice(0, 3).map(am => 
        `<span class="feature-pill">${am}</span>`
      ).join('');

      card.innerHTML = `
        <div class="property-image-container">
          <img src="${prop.image}" alt="${prop.title}">
        </div>
        <div class="property-details">
          <div>
            <div class="prop-header">
              <h3 class="prop-title">${prop.title}</h3>
              <span class="prop-rent">₹${prop.rent.toLocaleString()}/mo</span>
            </div>
            <div class="prop-locality">Metro: ${prop.metroDistanceKm} km • Safety: ${prop.safetyRating}/5</div>
          </div>
          <div class="prop-features" style="margin-top:10px;">${featuresHTML}</div>
        </div>
      `;
      propertyList.appendChild(card);

      // Map marker addition
      const marker = L.marker([prop.lat, prop.lng], {
        icon: L.divIcon({
          className: 'market-pin',
          html: `<div style="background:var(--accent-emerald); width:12px; height:12px; border-radius:50%; border:2px solid white; box-shadow:0 0 8px var(--accent-emerald);"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        })
      }).addTo(map);
      mapMarkers.push(marker);
    });

    const coords = localProps.map(p => [p.lat, p.lng]);
    map.fitBounds(coords, { padding: [50, 50] });

    // Draw Heatmap Overlay on chosen sector representing general locality zone
    const centerPoint = coords.reduce((acc, curr) => [acc[0] + curr[0]/coords.length, acc[1] + curr[1]/coords.length], [0, 0]);
    const heatmapCircle = L.circle(centerPoint, {
      color: 'rgba(16, 185, 129, 0.25)',
      fillColor: '#10b981',
      fillOpacity: 0.1,
      radius: 1800
    }).addTo(map);
    heatmapCircles.push(heatmapCircle);
  }

  // Draw alerts/insights
  response.insights.forEach(ins => {
    const box = document.createElement('div');
    box.className = "alert-box alert-info";
    box.innerHTML = `<span>ℹ️ ${ins}</span>`;
    alertContainer.appendChild(box);
  });
}

// 8. COMPARISON MODAL RENDER
function renderComparisonTable(recs) {
  // Trigger comparison rendering
  // Can be displayed side-by-side inside the modal or comparison panel
}

// 9. RAW JSON MODAL VIEW
function openRawJSONModal() {
  if (!currentJSONResponse) return;
  const modal = document.getElementById('json-modal');
  const display = document.getElementById('json-display-box');
  
  display.innerText = JSON.stringify(currentJSONResponse, null, 2);
  modal.classList.add('active');
}

function closeRawJSONModal() {
  const modal = document.getElementById('json-modal');
  modal.classList.remove('active');
}

// Initialize on page load
window.onload = () => {
  initMap();
  triggerLifestyleMatchmaker(); // Load initial matchmaker on startup
};
