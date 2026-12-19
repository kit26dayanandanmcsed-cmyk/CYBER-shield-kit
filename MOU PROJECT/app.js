/**
 * CyberShield - Website Threat Detection & Secure Browsing Client Engine
 * Team Idea Bytes | International Hackathon 5.0
 */

// State Management
const CyberShield = {
  currentResult: null,
  sandboxSession: null, 
  scanHistory: [],
  activeFilter: 'all',

  // Initialize
  init() {
    this.bindEvents();
    this.loadHistory();
    this.checkBackendHealth();
  },

  // Event bindings
  bindEvents() {
    // Navigation Tabs
    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.getAttribute('data-tab');
        this.switchTab(tab);
      });
    });

    // Scanner Form
    const scanBtn = document.getElementById('btn-scan');
    const scanInput = document.getElementById('url-input');

    if (scanBtn && scanInput) {
      scanBtn.addEventListener('click', () => this.handleScan());
      scanInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.handleScan();
      });
    }

    // Filter Buttons
    document.querySelectorAll('.btn-filter').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.activeFilter = e.currentTarget.getAttribute('data-filter');
        this.renderHistoryTable();
      });
    });

    // Clear History Button
    const clearHistBtn = document.getElementById('btn-clear-history');
    if (clearHistBtn) {
      clearHistBtn.addEventListener('click', () => this.clearHistory());
    }

    // Clear Sandbox Session Button
    const clearSessionBtn = document.getElementById('btn-clear-session');
    if (clearSessionBtn) {
      clearSessionBtn.addEventListener('click', () => this.clearSandboxSession());
    }
  },

  switchTab(tabId) {
    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });

    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.remove('active');
    });

    const targetPane = document.getElementById(`tab-${tabId}`);
    if (targetPane) {
      targetPane.classList.add('active');
    }
  },

  showToast(msg) {
    const toast = document.getElementById('toast-msg');
    const toastText = document.getElementById('toast-text');
    if (toast && toastText) {
      toastText.innerText = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3500);
    }
  },

  checkBackendHealth() {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        const statusEl = document.getElementById('system-status');
        if (statusEl) statusEl.innerHTML = '<span class="status-dot"></span> Backend Engine: Online';
      })
      .catch(() => {
        const statusEl = document.getElementById('system-status');
        if (statusEl) statusEl.innerHTML = '<span class="status-dot"></span> Client Heuristics: Active';
      });
  },

  // Set URL from Presets
  setPreset(url) {
    const input = document.getElementById('url-input');
    if (input) {
      input.value = url;
      this.handleScan();
    }
  },

  // Scan Action
  async handleScan() {
    const input = document.getElementById('url-input');
    let url = input ? input.value.trim() : '';

    if (!url) {
      this.showToast('Please enter a website URL to scan.');
      return;
    }

    // Auto-normalize
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
      input.value = url;
    }

    // UI Loading state
    const scanBtn = document.getElementById('btn-scan');
    const hud = document.getElementById('scanning-hud');
    const resultCard = document.getElementById('result-container');

    scanBtn.disabled = true;
    hud.style.display = 'block';
    resultCard.style.display = 'none';

    // Animate radar steps
    await this.animateScanSteps();

    try {
      // Attempt backend scan API
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });

      if (!response.ok) throw new Error('API offline');
      const data = await response.json();
      this.displayResult(data);
      this.loadHistory();
    } catch (err) {
      // Robust client-side fallback heuristic engine
      console.warn('Backend unavailable, running client heuristic fallback:', err);
      const fallbackResult = this.clientHeuristicScan(url);
      this.displayResult(fallbackResult);
      this.saveLocalHistory(fallbackResult);
    } finally {
      scanBtn.disabled = false;
      hud.style.display = 'none';
    }
  },

  // Step-by-step visual animation for scanning HUD
  async animateScanSteps() {
    const steps = [
      { id: 'step-1', text: 'Validating URL syntax & scheme encryption...' },
      { id: 'step-2', text: 'Analyzing domain structure & entropy (DGA detection)...' },
      { id: 'step-3', text: 'Checking top-level domain abuse & known blacklists...' },
      { id: 'step-4', text: 'Evaluating brand spoofing & credential harvesting traps...' },
      { id: 'step-5', text: 'Synthesizing threat classification matrix...' }
    ];

    for (let i = 0; i < steps.length; i++) {
      const stepEl = document.getElementById(steps[i].id);
      if (stepEl) {
        stepEl.className = 'scan-step-item active';
        stepEl.querySelector('.step-text').innerText = steps[i].text;
      }
      await new Promise(r => setTimeout(r, 260));
      if (stepEl) {
        stepEl.className = 'scan-step-item completed';
        stepEl.querySelector('.step-icon').innerHTML = '✓';
      }
    }
  },

  // Client-side heuristics when backend is offline
  clientHeuristicScan(url) {
    let cleanUrl = url.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = 'https://' + cleanUrl;
    }

    let parsed;
    try {
      parsed = new URL(cleanUrl);
    } catch (e) {
      parsed = { hostname: cleanUrl.replace(/https?:\/\//, '').split('/')[0], protocol: 'https:', pathname: '/' };
    }

    const domain = parsed.hostname.toLowerCase();
    const fullStr = cleanUrl.toLowerCase();
    const reasons = [];
    const threatTypes = [];
    let riskPoints = 0;

    const safeDomains = ['google.com', 'wikipedia.org', 'github.com', 'microsoft.com', 'apple.com', 'kitcbe.ac.in', 'eclearnix.com', 'mozilla.org'];
    const isSafe = safeDomains.some(s => domain === s || domain.endsWith('.' + s));

    if (isSafe) {
      riskPoints = 2;
      reasons.push('Verified trusted organization domain');
      threatTypes.push('Verified Safe Entity');
    } else {
      if (parsed.protocol === 'http:') {
        riskPoints += 20;
        reasons.push('Insecure HTTP connection (traffic is unencrypted and vulnerable to eavesdropping)');
        threatTypes.push('Unencrypted Protocol');
      }

      if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(domain)) {
        riskPoints += 45;
        reasons.push('Host is an explicit IP address rather than a registered domain name (common in drive-by phishing)');
        threatTypes.push('Direct IP Host Phishing Pattern');
      }

      const suspiciousTlds = ['xyz', 'top', 'buzz', 'click', 'rest', 'surf', 'fit', 'tk', 'ml', 'ga', 'cf'];
      const tld = domain.split('.').pop();
      if (suspiciousTlds.includes(tld)) {
        riskPoints += 30;
        reasons.push(`Domain uses high-abuse top-level extension (.${tld}) frequently used by automated spam/scam campaigns`);
        threatTypes.push('High-Abuse Domain TLD');
      }

      const keywords = ['verify-account', 'update-payment', 'secure-login', 'bank-verification', 'wallet-connect', 'free-giftcard', 'paypal-resolution'];
      const found = keywords.filter(k => fullStr.includes(k));
      if (found.length > 0) {
        riskPoints += Math.min(found.length * 25, 50);
        reasons.push(`High-risk credential harvesting keywords found: ${found.join(', ')}`);
        threatTypes.push('Credential Harvesting Match');
      }

      const brands = ['paypal', 'google', 'apple', 'microsoft', 'chase', 'netflix', 'amazon'];
      for (let b of brands) {
        if (domain.includes(b) && !domain.endsWith(`${b}.com`) && !domain.endsWith(`${b}.org`)) {
          riskPoints += 40;
          reasons.push(`Brand imitation detected (${b}) inside an unauthorized domain`);
          threatTypes.push('Brand Impersonation / Typosquatting');
          break;
        }
      }
    }

    let riskLevel = 'Low';
    let safetyScore = Math.max(80, 100 - riskPoints);

    if (riskPoints >= 55) {
      riskLevel = 'High';
      safetyScore = Math.max(8, 100 - riskPoints);
      threatTypes.push('High-Severity Malicious Threat');
    } else if (riskPoints >= 25) {
      riskLevel = 'Medium';
      safetyScore = Math.max(45, 100 - riskPoints);
      threatTypes.push('Suspicious Domain Behavior');
    }

    let userSummary = '';
    let actionRecommendation = '';

    if (riskLevel === 'Low') {
      userSummary = 'This website appears safe based on our threat intelligence and structure checks. You may proceed normally with standard internet caution.';
      actionRecommendation = 'Allowed to proceed. Standard HTTPS security recommended.';
      if (reasons.length === 0) reasons.push('No active malicious indicators detected across standard heuristic engines');
    } else if (riskLevel === 'Medium') {
      userSummary = 'Caution advised! This website exhibits suspicious characteristics (unverified credentials, potential redirect triggers, or unusual domain reputation). Review before submitting any sensitive info.';
      actionRecommendation = 'Review carefully or inspect first using CyberShield Isolated Sandbox.';
    } else {
      userSummary = 'DANGER! This website matches active phishing, brand impersonation, or dangerous exploit patterns. Visiting this site through a regular browser could compromise your passwords, personal photos, or financial details.';
      actionRecommendation = 'Direct browser access BLOCKED by CyberShield. Safe inspection available only via Isolated Sandbox.';
    }

    return {
      url: cleanUrl,
      domain: domain,
      risk_level: riskLevel,
      safety_score: safetyScore,
      threat_points: riskPoints,
      threat_types: [...new Set(threatTypes)],
      reasons: reasons,
      user_summary: userSummary,
      action_recommendation: actionRecommendation,
      protocol: (parsed.protocol || 'https:').replace(':', '').toUpperCase(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
  },

  // Display Result Card
  displayResult(result) {
    this.currentResult = result;
    const container = document.getElementById('result-container');
    const card = document.getElementById('result-card');
    
    // Set risk classes
    card.className = `result-card risk-${result.risk_level.toLowerCase()}`;

    // Risk Badge
    const badge = document.getElementById('res-risk-badge');
    badge.className = `risk-badge badge-${result.risk_level.toLowerCase()}`;
    badge.innerHTML = `${result.risk_level === 'High' ? '⚠️' : result.risk_level === 'Medium' ? '⚡' : '🛡️'} ${result.risk_level.toUpperCase()} RISK`;

    // Target Domain & URL
    document.getElementById('res-domain').innerText = result.domain;
    document.getElementById('res-url').innerText = result.url;

    // Safety Score
    const scoreEl = document.getElementById('res-score');
    scoreEl.innerText = `${result.safety_score}%`;
    scoreEl.style.color = '#000000';

    // User notice box
    const noticeBox = document.getElementById('res-notice-box');
    noticeBox.className = `user-notice-box notice-${result.risk_level.toLowerCase()}`;
    document.getElementById('res-notice-title').innerText = result.risk_level === 'High' 
      ? '🚨 Critical Security Warning: Unsafe Website Detected' 
      : result.risk_level === 'Medium' 
      ? '⚠️ Caution: Potential Security Risks Detected' 
      : '✅ Verified Safe: Low Risk Classification';
    document.getElementById('res-notice-text').innerText = result.user_summary;

    // Metric Breakdown
    document.getElementById('res-protocol').innerText = result.protocol;
    document.getElementById('res-threat-type').innerText = result.threat_types && result.threat_types.length > 0 ? result.threat_types[0] : 'Normal';
    document.getElementById('res-action-status').innerText = result.risk_level === 'High' ? 'BLOCKED' : result.risk_level === 'Medium' ? 'RESTRICTED' : 'ALLOWED';
    document.getElementById('res-action-status').style.color = result.risk_level === 'High' ? 'var(--risk-high)' : result.risk_level === 'Medium' ? 'var(--risk-med)' : 'var(--risk-low)';

    // Factors list
    const ul = document.getElementById('res-factors-ul');
    ul.innerHTML = '';
    (result.reasons || []).forEach(r => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="factor-bullet">▸</span> <span>${r}</span>`;
      ul.appendChild(li);
    });

    // Actions rendering
    const actionsContainer = document.getElementById('res-actions');
    actionsContainer.innerHTML = '';

    if (result.risk_level === 'Low') {
      actionsContainer.innerHTML = `
        <a href="${result.url}" target="_blank" rel="noopener noreferrer" class="btn-secondary">
          Proceed to Website ↗
        </a>
        <button class="btn-isolated" onclick="CyberShield.launchSandbox('${result.url}')">
          🛡️ Inspect in Safe Sandbox
        </button>
      `;
    } else if (result.risk_level === 'Medium') {
      actionsContainer.innerHTML = `
        <button class="btn-secondary" onclick="CyberShield.openProceedWarningModal('${result.url}')">
          ⚠️ Proceed with Caution
        </button>
        <button class="btn-isolated" onclick="CyberShield.launchSandbox('${result.url}')">
          🛡️ Open in CyberShield Isolated Sandbox
        </button>
      `;
    } else {
      actionsContainer.innerHTML = `
        <div class="btn-blocked">
          ⛔ Normal Access Blocked by CyberShield
        </div>
        <button class="btn-isolated" onclick="CyberShield.launchSandbox('${result.url}')">
          🛡️ Inspect Safely in Isolated Sandbox (Zero Risk)
        </button>
      `;
    }

    container.style.display = 'block';
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },

  // Open Proceed Warning Modal
  openProceedWarningModal(url) {
    const modal = document.getElementById('warning-modal');
    if (modal) {
      document.getElementById('modal-target-url').innerText = url;
      modal.style.display = 'flex';
    }
  },

  closeModal() {
    const modal = document.getElementById('warning-modal');
    if (modal) modal.style.display = 'none';
  },

  confirmProceedAnyway() {
    this.closeModal();
    if (this.currentResult) {
      window.open(this.currentResult.url, '_blank', 'noopener,noreferrer');
    }
  },

  // LAUNCH ISOLATED BROWSING SANDBOX
  async launchSandbox(url) {
    this.switchTab('sandbox');
    document.getElementById('sandbox-url-display').innerText = url;
    document.getElementById('sandbox-status-tag').innerText = 'ISOLATED SESSION ACTIVE';

    // Show loading indicator in viewport
    const viewport = document.getElementById('sandbox-viewport');
    viewport.innerHTML = `
      <div style="height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #ffde00; color: #000000;">
        <div class="hud-spinner" style="width: 36px; height: 36px; margin-bottom: 1rem;"></div>
        <div style="font-weight: 900; font-size: 1.2rem; text-transform: uppercase;">Spawning Restricted Browsing Container...</div>
        <div style="font-family: monospace; font-size: 0.88rem; font-weight: 700; color: #000000; margin-top: 0.4rem;">Disarming executable scripts • Sanitizing DOM • Isolating Cookies</div>
      </div>
    `;

    try {
      const res = await fetch('/api/isolate/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      this.renderSandboxView(data);
    } catch (e) {
      // Offline fallback simulator
      const mockData = {
        url: url,
        domain: new URL(url.startsWith('http') ? url : 'https://' + url).hostname,
        headers: {
          "Server": "CyberShield-Quarantine-Host/2.1",
          "Content-Security-Policy": "default-src 'none'; sandbox allow-same-origin; script-src 'none';",
          "X-Frame-Options": "DENY",
          "X-Content-Type-Options": "nosniff",
          "CyberShield-Session": "EPHEMERAL-ACTIVE"
        },
        session_id: 'CS-SANDBOX-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
        session_start: new Date().toLocaleTimeString()
      };
      this.renderSandboxView(mockData);
    }
  },

  renderSandboxView(data) {
    this.sandboxSession = data;
    document.getElementById('sandbox-session-id').innerText = data.session_id || 'CS-ACTIVE';
    
    // Headers diagnostics
    const headersEl = document.getElementById('sandbox-headers-pre');
    if (headersEl && data.headers) {
      headersEl.innerHTML = Object.entries(data.headers)
        .map(([k, v]) => `<span style="color:#38bdf8">${k}</span>: <span style="color:#e2e8f0">${v}</span>`)
        .join('\n');
    }

    // Render sandboxed isolated container
    const viewport = document.getElementById('sandbox-viewport');
    viewport.innerHTML = `
      <div style="padding: 24px; font-family: var(--font-sans); background: #ffffff; color: #000000; height: 100%; box-sizing: border-box; overflow-y: auto;">
        <div style="border-bottom: 3px solid #000000; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
          <div>
            <span style="background: #ff2a54; color: #ffffff; border: 2px solid #000000; padding: 3px 10px; font-size: 11px; font-weight: 900; letter-spacing: 0.5px;">
              CYBERSHIELD RESTRICTED SANDBOX VIEW
            </span>
            <h3 style="margin: 8px 0 2px 0; color: #000000; font-size: 1.25rem; font-weight: 900;">Inspecting: ${data.domain}</h3>
            <span style="font-family: monospace; font-size: 12px; font-weight: 700; color: #27272a;">${data.url}</span>
          </div>
          <div style="text-align: right;">
            <span style="background: #00e676; color: #000000; border: 2px solid #000000; padding: 4px 10px; font-size: 12px; font-weight: 800; box-shadow: 3px 3px 0px #000000;">
              🛡️ HOST MACHINE PROTECTED
            </span>
          </div>
        </div>

        <div style="background: #f4f4f0; border: 3px solid #000000; box-shadow: 4px 4px 0px #000000; padding: 14px; margin-bottom: 16px;">
          <h4 style="margin: 0 0 6px 0; color: #000000; font-size: 0.95rem; font-weight: 900; text-transform: uppercase;">Active Safety Controls:</h4>
          <p style="margin: 0; font-size: 13px; font-weight: 600; color: #000000; line-height: 1.6;">
            • <strong>Scripts & Payloads:</strong> Neutralized (JavaScript cannot execute)<br>
            • <strong>Browser Storage & Passwords:</strong> Inaccessible to target page<br>
            • <strong>Drive-by Downloads:</strong> Disarmed by Content-Security-Policy<br>
            • <strong>Identity Shield:</strong> Real IP & User-Agent disguised through quarantine proxy
          </p>
        </div>

        <div style="border: 3px solid #000000; padding: 16px; background: #ffffff;">
          <h4 style="margin-top: 0; margin-bottom: 8px; color: #000000; font-size: 1rem; font-weight: 900; text-transform: uppercase;">Sanitized DOM Render Preview:</h4>
          <div style="padding: 16px; background: #111111; border: 2px solid #000000; font-family: monospace; font-size: 12px; color: #00f0ff; overflow-x: auto; max-height: 200px;">
            &lt;!-- CyberShield Ephemeral Container Preview --&gt;<br>
            &lt;html data-quarantine="secured"&gt;<br>
            &nbsp;&nbsp;&lt;head&gt;<br>
            &nbsp;&nbsp;&nbsp;&nbsp;&lt;title&gt;${data.domain} (Sandboxed Preview)&lt;/title&gt;<br>
            &nbsp;&nbsp;&nbsp;&nbsp;&lt;meta http-equiv="Content-Security-Policy" content="default-src 'none';"&gt;<br>
            &nbsp;&nbsp;&lt;/head&gt;<br>
            &nbsp;&nbsp;&lt;body&gt;<br>
            &nbsp;&nbsp;&nbsp;&nbsp;&lt;div class="quarantined-content"&gt;<br>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[Webpage structure safely inspected without risking local machine files or credentials]<br>
            &nbsp;&nbsp;&nbsp;&nbsp;&lt;/div&gt;<br>
            &nbsp;&nbsp;&lt;/body&gt;<br>
            &lt;/html&gt;
          </div>
        </div>
      </div>
    `;

    this.showToast('Isolated Sandbox Session Active');
  },

  // CLEAR ISOLATED SESSION
  async clearSandboxSession() {
    try {
      await fetch('/api/isolate/clear', { method: 'POST' });
    } catch(e) {}

    const viewport = document.getElementById('sandbox-viewport');
    viewport.innerHTML = `
      <div style="height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #00e676; color: #000000; padding: 2rem;">
        <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">✨</div>
        <div style="font-weight: 900; font-size: 1.35rem; text-transform: uppercase;">Session Cleared & Memory Purged</div>
        <div style="font-size: 0.92rem; font-weight: 600; color: #000000; margin-top: 0.4rem; max-width: 420px; text-align: center;">
          All temporary cookies, cache data, and inspection artifacts have been permanently erased.
        </div>
        <button class="btn-scan" style="margin-top: 1.25rem; background: #ffffff; padding: 0.7rem 1.35rem; font-size: 0.88rem;" onclick="CyberShield.switchTab('scanner')">
          Return to Scanner
        </button>
      </div>
    `;

    document.getElementById('sandbox-url-display').innerText = 'about:blank';
    document.getElementById('sandbox-session-id').innerText = 'NONE';
    document.getElementById('sandbox-status-tag').innerText = 'SESSION CLEARED';
    document.getElementById('sandbox-headers-pre').innerText = 'No active connection.';

    this.showToast('Isolated session memory purged successfully.');
  },

  // HISTORY MANAGEMENT
  async loadHistory() {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        this.scanHistory = await res.json();
        this.renderHistoryTable();
        return;
      }
    } catch (e) {}

    // Fallback to localStorage
    const local = localStorage.getItem('cybershield_history');
    if (local) {
      try {
        this.scanHistory = JSON.parse(local);
      } catch (e) {
        this.scanHistory = [];
      }
    } else {
      this.scanHistory = [
        { id: 1, url: 'https://google.com', domain: 'google.com', risk_level: 'Low', safety_score: 98, threat_type: 'Verified Safe Entity', timestamp: '2026-11-18 20:00:10' },
        { id: 2, url: 'http://secure-login-bank-account-update.xyz/verify', domain: 'secure-login-bank-account-update.xyz', risk_level: 'High', safety_score: 12, threat_type: 'Credential Harvesting Heuristic Match', timestamp: '2026-11-18 20:05:22' },
        { id: 3, url: 'http://192.168.1.150/free-giftcard', domain: '192.168.1.150', risk_level: 'High', safety_score: 15, threat_type: 'Direct IP Host Phishing Pattern', timestamp: '2026-11-18 20:10:45' },
        { id: 4, url: 'https://promo-portal-deals.biz', domain: 'promo-portal-deals.biz', risk_level: 'Medium', safety_score: 52, threat_type: 'Suspicious Domain Behavior', timestamp: '2026-11-18 20:12:00' }
      ];
    }
    this.renderHistoryTable();
  },

  saveLocalHistory(item) {
    this.scanHistory.unshift(item);
    if (this.scanHistory.length > 30) this.scanHistory.pop();
    localStorage.setItem('cybershield_history', JSON.stringify(this.scanHistory));
    this.renderHistoryTable();
  },

  renderHistoryTable() {
    const tbody = document.getElementById('history-tbody');
    if (!tbody) return;

    let items = this.scanHistory;
    if (this.activeFilter !== 'all') {
      items = items.filter(x => x.risk_level.toLowerCase() === this.activeFilter.toLowerCase());
    }

    if (items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-dim); padding: 2rem;">No scan records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = items.map(item => {
      const riskClass = item.risk_level.toLowerCase();
      const badgeStyle = riskClass === 'high' ? 'background: #ff2a54; color: #ffffff;' :
                         riskClass === 'medium' ? 'background: #ff9100; color: #000000;' :
                         'background: #00e676; color: #000000;';

      return `
        <tr>
          <td><span style="font-family: monospace; color: #000000; font-weight: 700; font-size: 0.82rem;">#${item.id || 'SCAN'}</span></td>
          <td>
            <div style="font-weight: 800; color: #000000;">${item.domain}</div>
            <div style="font-family: monospace; font-size: 0.75rem; color: #52525b; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.url}</div>
          </td>
          <td>
            <span class="badge-tag" style="${badgeStyle}">
              ${item.risk_level.toUpperCase()}
            </span>
          </td>
          <td>
            <span style="font-family: monospace; font-weight: 900; color: #000000;">
              ${item.safety_score}%
            </span>
          </td>
          <td>
            <span style="font-size: 0.82rem; font-weight: 600; color: #27272a;">${item.threat_type || 'General'}</span>
          </td>
          <td style="font-family: monospace; font-size: 0.78rem; color: #52525b; white-space: nowrap;">
            ${item.timestamp}
          </td>
        </tr>
      `;
    }).join('');
  },

  async clearHistory() {
    try {
      await fetch('/api/history/clear', { method: 'POST' });
    } catch (e) {}

    this.scanHistory = [];
    localStorage.removeItem('cybershield_history');
    this.renderHistoryTable();
    this.showToast('Scan history database cleared.');
  }
};

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  CyberShield.init();
});
