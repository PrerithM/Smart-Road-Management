/**
 * Renders the HTML, CSS, and JS bundle for the Pothole Tracker Dashboard.
 * Designed in Swiss Design (International Typographic Style).
 * Uses high contrast black, red, green, and structured neutral grids.
 * @returns {string} The complete HTML document
 */
export function renderDashboard() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>POTHOLE TRACKER // ROAD SYSTEMS MANAGEMENT</title>
  
  <!-- Leaflet Map CSS -->
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>
  
  <!-- Typography (Inter & Space Grotesk) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">

  <style>
    :root {
      --bg-color: #0d0d0d;
      --card-bg: #141414;
      --border-color: #262626;
      --text-main: #f3f3f3;
      --text-muted: #8c8c8c;
      --swiss-red: #ff3b30;
      --swiss-green: #34c759;
      --swiss-accent: #ffffff;
      --font-header: 'Space Grotesk', sans-serif;
      --font-body: 'Inter', sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg-color);
      color: var(--text-main);
      font-family: var(--font-body);
      line-height: 1.5;
      overflow-x: hidden;
      padding: 40px;
    }

    /* Swiss Design Layout Structure */
    header {
      border-bottom: 2px solid var(--swiss-accent);
      padding-bottom: 20px;
      margin-bottom: 40px;
      display: grid;
      grid-template-columns: 2fr 1fr;
      align-items: flex-end;
    }

    h1 {
      font-family: var(--font-header);
      font-weight: 700;
      font-size: clamp(2rem, 5vw, 4.5rem);
      line-height: 0.9;
      text-transform: uppercase;
      letter-spacing: -2px;
      color: var(--text-main);
    }

    .header-metadata {
      font-family: var(--font-header);
      text-transform: uppercase;
      font-size: 0.85rem;
      letter-spacing: 2px;
      color: var(--text-muted);
      text-align: right;
    }

    .header-metadata span {
      display: block;
      color: var(--swiss-red);
      font-weight: 700;
    }

    /* Grid layout */
    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 30px;
    }

    @media (min-width: 1024px) {
      .dashboard-grid {
        grid-template-columns: 350px 1fr;
      }
    }

    /* Cards / Structural containers */
    .swiss-card {
      background-color: var(--card-bg);
      border: 1px solid var(--border-color);
      padding: 30px;
      position: relative;
    }

    .swiss-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 4px;
      height: 100%;
      background-color: var(--swiss-accent);
    }

    .swiss-card.critical::before {
      background-color: var(--swiss-red);
    }

    .swiss-card.resolved::before {
      background-color: var(--swiss-green);
    }

    .card-title {
      font-family: var(--font-header);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 3px;
      color: var(--text-muted);
      margin-bottom: 25px;
      font-weight: 700;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stat-number {
      font-family: var(--font-header);
      font-size: 4rem;
      font-weight: 700;
      line-height: 1;
      letter-spacing: -3px;
      margin-bottom: 5px;
    }

    .stat-number.red {
      color: var(--swiss-red);
    }

    .stat-number.green {
      color: var(--swiss-green);
    }

    .stat-label {
      font-size: 0.85rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* Stats Panel */
    .stats-panel {
      display: grid;
      grid-template-columns: 1fr;
      gap: 20px;
      align-content: start;
    }

    @media (min-width: 640px) and (max-width: 1023px) {
      .stats-panel {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    /* Live Map Container */
    #map-container {
      height: 450px;
      border: 1px solid var(--border-color);
      position: relative;
      margin-bottom: 30px;
    }

    #map {
      height: 100%;
      width: 100%;
    }

    /* Table Design */
    .table-container {
      overflow-x: auto;
      border: 1px solid var(--border-color);
      background-color: var(--card-bg);
      margin-top: 30px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      font-family: var(--font-header);
      text-transform: uppercase;
      font-size: 0.75rem;
      letter-spacing: 2px;
      color: var(--text-muted);
      padding: 15px 20px;
      border-bottom: 2px solid var(--border-color);
      background-color: rgba(255,255,255,0.02);
    }

    td {
      padding: 18px 20px;
      border-bottom: 1px solid var(--border-color);
      font-size: 0.9rem;
    }

    tr:last-child td {
      border-bottom: none;
    }

    tr:hover td {
      background-color: rgba(255,255,255,0.01);
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-family: var(--font-header);
      border-radius: 0;
    }

    .status-badge.red {
      background-color: rgba(255, 59, 48, 0.1);
      color: var(--swiss-red);
      border: 1px solid var(--swiss-red);
    }

    .status-badge.green {
      background-color: rgba(52, 199, 89, 0.1);
      color: var(--swiss-green);
      border: 1px solid var(--swiss-green);
    }

    .status-badge.orange {
      background-color: rgba(255, 149, 0, 0.1);
      color: #ff9500;
      border: 1px solid #ff9500;
    }

    .btn-resolve {
      background-color: transparent;
      border: 1px solid var(--text-main);
      color: var(--text-main);
      padding: 6px 14px;
      font-family: var(--font-header);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-resolve:hover {
      background-color: var(--text-main);
      color: var(--bg-color);
    }

    /* Leaflet Dark Mode Popup Styles */
    .leaflet-popup-content-wrapper {
      background-color: var(--card-bg) !important;
      color: var(--text-main) !important;
      border: 1px solid var(--border-color) !important;
      border-radius: 0 !important;
      padding: 5px;
    }

    .leaflet-popup-tip {
      background-color: var(--card-bg) !important;
      border: 1px solid var(--border-color) !important;
    }

    .popup-title {
      font-family: var(--font-header);
      text-transform: uppercase;
      font-size: 0.85rem;
      letter-spacing: 1px;
      margin-bottom: 8px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 4px;
    }

    .popup-detail {
      font-size: 0.8rem;
      margin-bottom: 4px;
      color: var(--text-muted);
    }

    .popup-detail strong {
      color: var(--text-main);
    }

    .popup-btn {
      margin-top: 10px;
      width: 100%;
      text-align: center;
    }
  </style>
</head>
<body>

  <header>
    <div>
      <h1>Road Maintenance</h1>
      <h1 style="color: var(--swiss-red);">Monitoring System</h1>
    </div>
    <div class="header-metadata">
      System status: <span>Active // Online</span>
      SLA threshold: <span>5 Days Limit</span>
    </div>
  </header>

  <div class="dashboard-grid">
    
    <!-- Stats Sidebar -->
    <div class="stats-panel">
      
      <div class="swiss-card critical">
        <div class="card-title">Active Hazards</div>
        <div class="stat-number red" id="stat-active">0</div>
        <div class="stat-label">Pending Resolution</div>
      </div>
      
      <div class="swiss-card resolved">
        <div class="card-title">Resolved Potholes</div>
        <div class="stat-number green" id="stat-resolved">0</div>
        <div class="stat-label">Fixed and Closed</div>
      </div>

      <div class="swiss-card">
        <div class="card-title">SLA Compliance</div>
        <div class="stat-number" id="stat-sla">100%</div>
        <div class="stat-label">Within 5 Days SLA</div>
      </div>

    </div>

    <!-- Map & List -->
    <div>
      <div id="map-container">
        <div id="map"></div>
      </div>

      <h2 style="font-family: var(--font-header); text-transform: uppercase; font-size: 1.2rem; letter-spacing: 2px;">Hazard Log & SLA Tracking</h2>
      
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Report ID</th>
              <th>Location</th>
              <th>Potholes</th>
              <th>Time Elapsed</th>
              <th>SLA Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="reports-table-body">
            <tr>
              <td colspan="6" style="text-align: center; color: var(--text-muted);">Fetching reports...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>

  <!-- Leaflet Map JS -->
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
  
  <script>
    let map;
    let markersLayer = L.layerGroup();
    let reportsData = [];

    // Initialize Map with dark tiles matching the Swiss aesthetic
    function initMap() {
      map = L.map('map').setView([12.9716, 77.5946], 11); // Defaults to Bangalore coordinates

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      markersLayer.addTo(map);
    }

    // SLA Calculation logic
    function getSlaDetails(report) {
      const reportDate = new Date(report.timestamp);
      const isResolved = !!report.resolvedAt;
      const endDate = isResolved ? new Date(report.resolvedAt) : new Date();
      
      const timeDiff = endDate - reportDate;
      const daysElapsed = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
      const hoursElapsed = Math.floor(timeDiff / (1000 * 60 * 60)) % 24;

      let elapsedText = \`\${daysElapsed}d \${hoursElapsed}h\`;
      let statusClass = "red";
      let statusText = "SLA Breached";

      if (isResolved) {
        const metSla = daysElapsed <= 5;
        statusText = metSla ? "Fixed (In SLA)" : "Fixed (Late)";
        statusClass = metSla ? "green" : "orange";
      } else {
        if (daysElapsed <= 5) {
          const daysLeft = 5 - daysElapsed;
          statusText = daysLeft === 0 ? "Last day" : \`\${daysLeft}d remaining\`;
          statusClass = "orange";
        }
      }

      return {
        isResolved,
        daysElapsed,
        elapsedText,
        statusText,
        statusClass,
        metSla: isResolved ? daysElapsed <= 5 : daysElapsed <= 5
      };
    }

    async function loadReports() {
      try {
        const res = await fetch('/api/reports');
        if (!res.ok) throw new Error("HTTP error " + res.status);
        reportsData = await res.json();
        
        updateStats();
        updateTable();
        updateMapPins();
      } catch (err) {
        console.error("Failed to load reports:", err);
      }
    }

    function updateStats() {
      let active = 0;
      let resolved = 0;
      let metSlaCount = 0;
      let totalCount = reportsData.length;

      reportsData.forEach(r => {
        const sla = getSlaDetails(r);
        if (r.resolvedAt) {
          resolved++;
          if (sla.daysElapsed <= 5) metSlaCount++;
        } else {
          active++;
          if (sla.daysElapsed <= 5) metSlaCount++;
        }
      });

      document.getElementById('stat-active').textContent = active;
      document.getElementById('stat-resolved').textContent = resolved;

      const compliance = totalCount > 0 ? Math.round((metSlaCount / totalCount) * 100) : 100;
      document.getElementById('stat-sla').textContent = compliance + "%";
    }

    function updateTable() {
      const tbody = document.getElementById('reports-table-body');
      tbody.innerHTML = '';

      if (reportsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No reports found.</td></tr>';
        return;
      }

      reportsData.forEach(r => {
        const sla = getSlaDetails(r);
        const tr = document.createElement('tr');
        
        const low = r.potholes?.low || 0;
        const medium = r.potholes?.medium || 0;
        const high = r.potholes?.high || 0;
        const total = low + medium + high;

        tr.innerHTML = \`
          <td style="font-family: var(--font-header); font-size: 0.8rem; letter-spacing: 1px;">\${r.id}</td>
          <td style="font-weight: 600;">\${r.location || 'Unknown'}</td>
          <td>🔴 \${high} | 🟡 \u200B\${medium} | 🟢 \u200B\${low}</td>
          <td>\${sla.elapsedText}</td>
          <td><span class="status-badge \${sla.statusClass}">\${sla.statusText}</span></td>
          <td>
            \${!r.resolvedAt ? \`<button class="btn-resolve" onclick="resolveHazard('\${r.id}')">Mark Fixed</button>\` : \`<span style="color: var(--swiss-green); font-size: 0.8rem; font-family: var(--font-header); text-transform: uppercase;">Done</span>\`}
          </td>
        \`;
        tbody.appendChild(tr);
      });
    }

    function updateMapPins() {
      markersLayer.clearLayers();
      const bounds = [];

      reportsData.forEach(r => {
        if (r.coordinates && r.coordinates.latitude && r.coordinates.longitude) {
          const lat = r.coordinates.latitude;
          const lon = r.coordinates.longitude;
          bounds.push([lat, lon]);

          const sla = getSlaDetails(r);
          const pinColor = r.resolvedAt ? varColor('--swiss-green') : varColor('--swiss-red');

          const circle = L.circleMarker([lat, lon], {
            radius: 8,
            fillColor: pinColor,
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
          });

          // Popup content
          const popupHtml = \`
            <div class="popup-title">\${r.id}</div>
            <div class="popup-detail"><strong>Location:</strong> \${r.location}</div>
            <div class="popup-detail"><strong>Hazards:</strong> High: \${r.potholes?.high || 0} | Mid: \${r.potholes?.medium || 0} | Low: \${r.potholes?.low || 0}</div>
            <div class="popup-detail"><strong>SLA Status:</strong> \${sla.statusText}</div>
            \${!r.resolvedAt ? \`<div class="popup-btn"><button class="btn-resolve" onclick="resolveHazard('\${r.id}')" style="width: 100%;">Mark Fixed</button></div>\` : ''}
          \`;

          circle.bindPopup(popupHtml);
          markersLayer.addLayer(circle);
        }
      });

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }

    function varColor(cssVar) {
      return cssVar === '--swiss-green' ? '#34c759' : '#ff3b30';
    }

    async function resolveHazard(id) {
      if (!confirm(\`Are you sure you want to mark report \${id} as fixed?\`)) return;
      
      try {
        const res = await fetch('/api/reports/resolve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id })
        });
        
        if (res.ok) {
          loadReports();
        } else {
          alert('Failed to resolve report.');
        }
      } catch (err) {
        console.error('Error resolving report:', err);
      }
    }

    window.onload = () => {
      initMap();
      loadReports();
      setInterval(loadReports, 30000); // refresh every 30s
    };
  </script>
</body>
</html>`;
}
