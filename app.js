const ANALYTICS_CONFIG = {
  goatcounterCode: 'openregistrylabs', // activates https://openregistrylabs.goatcounter.com
  cloudflareBeaconToken: '', // optional alternative: Cloudflare Web Analytics site token
  apifyAffiliateCode: '',    // auto-appends ?fpr=<code> to all outbound Apify links once approved
};

const ATTR_STORAGE_KEY = 'orl_attr_v1';

const REFERRER_SOURCE_MAP = [
  ['github.com', 'github'],
  ['gist.github.com', 'github'],
  ['reddit.com', 'reddit'],
  ['dev.to', 'devto'],
  ['glama.ai', 'glama'],
  ['agensi.io', 'agensi'],
  ['pulsemcp.com', 'pulsemcp'],
  ['n8n.io', 'n8n'],
  ['youtube.com', 'youtube'],
  ['youtu.be', 'youtube'],
  ['x.com', 'x'],
  ['twitter.com', 'x'],
  ['t.co', 'x'],
  ['google.', 'google'],
  ['bing.com', 'bing'],
  ['apify.com', 'apify'],
];

function sanitizeToken(val, fallback) {
  const clean = String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return clean || fallback;
}

function classifyReferrer(ref) {
  if (!ref) return 'direct';
  try {
    const host = new URL(ref).hostname.toLowerCase().replace(/^www\./, '');
    if (host === window.location.hostname.toLowerCase()) return 'direct';
    for (const [needle, label] of REFERRER_SOURCE_MAP) {
      if (host.includes(needle)) return label;
    }
    return sanitizeToken(host.split('.')[0], 'referral');
  } catch {
    return 'direct';
  }
}

function getInboundAttribution() {
  let cached = null;
  try {
    const raw = window.sessionStorage.getItem(ATTR_STORAGE_KEY);
    if (raw) cached = JSON.parse(raw);
  } catch {
    // sessionStorage unavailable
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source');
  if (utmSource) {
    const attr = {
      source: sanitizeToken(utmSource, 'direct'),
      medium: sanitizeToken(params.get('utm_medium'), 'referral'),
      campaign: sanitizeToken(params.get('utm_campaign'), ''),
      content: sanitizeToken(params.get('utm_content'), ''),
    };
    try {
      window.sessionStorage.setItem(ATTR_STORAGE_KEY, JSON.stringify(attr));
    } catch {
      // ignore storage quota/privacy errors
    }
    return attr;
  }

  if (cached && cached.source) return cached;

  const refSource = classifyReferrer(document.referrer);
  const attr = {
    source: refSource,
    medium: refSource === 'direct' ? 'referral' : 'referral',
    campaign: '',
    content: '',
  };
  try {
    window.sessionStorage.setItem(ATTR_STORAGE_KEY, JSON.stringify(attr));
  } catch {
    // ignore storage errors
  }
  return attr;
}

function tagOutboundApifyLinks(attr) {
  const anchors = document.querySelectorAll('a[href]');
  anchors.forEach((a) => {
    const rawHref = a.getAttribute('href') || '';
    if (!rawHref.startsWith('https://apify.com/') && !rawHref.startsWith('https://console.apify.com/')) {
      return;
    }
    try {
      const url = new URL(a.href);
      const pathSlug = url.pathname.split('/').filter(Boolean).slice(-1)[0] || 'home';
      url.searchParams.set('utm_source', attr.source === 'direct' ? 'portal' : `portal_${attr.source}`);
      url.searchParams.set('utm_medium', attr.medium || 'referral');
      url.searchParams.set('utm_campaign', sanitizeToken(a.dataset.trackSection, 'portal'));
      url.searchParams.set('utm_content', sanitizeToken(a.dataset.trackTarget, pathSlug));
      if (ANALYTICS_CONFIG.apifyAffiliateCode) {
        url.searchParams.set('fpr', ANALYTICS_CONFIG.apifyAffiliateCode);
      }
      a.href = url.toString();
    } catch {
      // ignore malformed URL
    }
  });
}

function initAnalytics() {
  if (ANALYTICS_CONFIG.goatcounterCode && !document.querySelector('script[data-goatcounter]')) {
    const gc = document.createElement('script');
    gc.async = true;
    gc.src = 'https://gc.zgo.at/count.js';
    gc.dataset.goatcounter = `https://${ANALYTICS_CONFIG.goatcounterCode}.goatcounter.com/count`;
    document.head.appendChild(gc);
  }
  if (ANALYTICS_CONFIG.cloudflareBeaconToken) {
    const cf = document.createElement('script');
    cf.defer = true;
    cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.dataset.cfBeacon = JSON.stringify({ token: ANALYTICS_CONFIG.cloudflareBeaconToken });
    document.head.appendChild(cf);
  }
}

function trackEvent(eventPath, title) {
  try {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({
        path: eventPath,
        title: title || eventPath,
        event: true,
      });
    }
  } catch {
    // non-blocking telemetry
  }
}

const ACTORS = {
  'us-sam-gov-contracts': {
    label: 'SAM.gov Federal Contracts & RFP Leads',
    freePer1k: 2.5,
    goldPer1k: 1.75,
    sampleInput: {
      query: 'cybersecurity',
      activeOnly: true,
      naicsCodes: ['541512'],
      includeFullDetails: true,
      maxResults: 25,
    },
    mcpKey: 'sam-gov-contracts',
  },
  'sec-form-d-startup-leads': {
    label: 'SEC Form D Startup Funding Leads',
    freePer1k: 3.0,
    goldPer1k: 2.1,
    sampleInput: {
      lookbackDays: 14,
      excludePooledInvestmentFunds: true,
      industryGroups: ['Other Technology'],
      maxResults: 25,
    },
    mcpKey: 'sec-form-d-startup-leads',
  },
  'us-building-solar-permits': {
    label: 'US Building, Solar & Construction Permits',
    freePer1k: 2.0,
    goldPer1k: 1.4,
    sampleInput: {
      lookbackDays: 14,
      tradeCategories: ['solar', 'roofing'],
      maxResults: 50,
    },
    mcpKey: 'us-building-solar-permits',
  },
  'us-healthcare-npi-leads': {
    label: 'US Healthcare NPI Registry Leads',
    freePer1k: 2.0,
    goldPer1k: 1.4,
    sampleInput: {
      states: ['CA'],
      taxonomies: ['Dentist'],
      enumerationType: 'NPI-2',
      maxResults: 50,
    },
    mcpKey: 'us-healthcare-npi-leads',
  },
  'uk-visa-sponsor-leads': {
    label: 'UK Visa Sponsor Register Leads',
    freePer1k: 1.0,
    goldPer1k: 0.7,
    sampleInput: {
      cities: ['London'],
      routes: ['Skilled Worker'],
      deduplicateByCompany: true,
      maxResults: 100,
    },
    mcpKey: 'uk-visa-sponsor-leads',
  },
};

let activeTab = 'claude';

function formatUsd(n) {
  return n < 0.01 ? `$${n.toFixed(4)}` : `$${n.toFixed(2)}`;
}

function updateEstimator() {
  const actorKey = document.getElementById('est-actor').value;
  const rows = Number(document.getElementById('est-rows').value) || 1000;
  const tier = document.getElementById('est-tier').value;
  const actor = ACTORS[actorKey];
  const rate = tier === 'gold' ? actor.goldPer1k : actor.freePer1k;
  const cost = (rows / 1000) * rate + 0.00005;
  const freeCreditRows = Math.floor((5 / rate) * 1000);

  document.getElementById('est-rows-num').value = rows;
  document.getElementById('est-price').textContent = formatUsd(cost);
  document.getElementById('est-meta').textContent =
    `$${rate.toFixed(2)} / 1,000 rows · $5 free Apify credit covers ~${freeCreditRows.toLocaleString()} rows/mo`;
}

function buildSnippet(tab, actorKey) {
  const a = ACTORS[actorKey];
  const mcpUrl = `https://mcp.apify.com/?tools=open-registry-labs/${actorKey}`;
  if (tab === 'claude' || tab === 'cursor') {
    return JSON.stringify(
      {
        mcpServers: {
          [a.mcpKey]: {
            type: 'http',
            url: mcpUrl,
            headers: {
              Authorization: 'Bearer YOUR_APIFY_TOKEN',
            },
          },
        },
      },
      null,
      2,
    );
  }
  if (tab === 'vscode') {
    return JSON.stringify(
      {
        servers: {
          [a.mcpKey]: {
            type: 'http',
            url: mcpUrl,
            headers: {
              Authorization: 'Bearer ${input:apify_token}',
            },
          },
        },
      },
      null,
      2,
    );
  }
  if (tab === 'curl') {
    return `curl -sS -X POST \\\n  "https://api.apify.com/v2/acts/open-registry-labs~${actorKey}/run-sync-get-dataset-items" \\\n  -H "Authorization: Bearer $APIFY_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(a.sampleInput, null, 2)}'`;
  }
  if (tab === 'python') {
    return `import os\nfrom apify_client import ApifyClient\n\nclient = ApifyClient(os.environ["APIFY_TOKEN"])\nrun = client.actor("open-registry-labs/${actorKey}").call(\n    run_input=${JSON.stringify(a.sampleInput, null, 4)}\n)\nitems = list(client.dataset(run["defaultDatasetId"]).iterate_items())\nprint(f"Fetched {len(items)} verified rows")`;
  }
  if (tab === 'clay') {
    return `// Clay Bulk Import (1 Request = 1 Batch Table — DO NOT run as per-row enrichment!)\n//\n// Option A (All Clay plans incl. Free/Launch — recommended):\n//   Actions -> View all sources -> Import data from Apify Actor\n//   Actor: open-registry-labs/${actorKey} (BYO Apify API key)\n//   Input JSON: paste the object below -> 1 run = 1 batch table\n//\n// Option B (Clay Growth/Enterprise — HTTP API as Source):\n//   Actions -> View all sources -> Import data from an HTTP API\n//   Account: saved HTTP API (Headers) account (Key: Authorization, Value: Bearer YOUR_APIFY_TOKEN)\n//   Method: POST\n//   Endpoint: https://api.apify.com/v2/acts/open-registry-labs~${actorKey}/run-sync-get-dataset-items\n//   Header: Content-Type: application/json\n//   Results path: leave BLANK (returns a root JSON array [...])\n//   Body (JSON):\n${JSON.stringify(a.sampleInput, null, 2)}\n//\n// WARNING: Never paste a static query into a per-row HTTP API enrichment column\n// or click "Save & run first 10 rows" — that fires 10x identical Actor runs & bills 10x!`;
  }
  return `// n8n HTTP Request node:\n// Method: POST\n// URL: https://api.apify.com/v2/acts/open-registry-labs~${actorKey}/run-sync-get-dataset-items\n// Header: Authorization = Bearer {{ $env.APIFY_TOKEN }}\n// Body (JSON):\n${JSON.stringify(a.sampleInput, null, 2)}`;
}

function updateCode() {
  const actorKey = document.getElementById('cfg-actor').value;
  document.getElementById('cfg-code').textContent = buildSnippet(activeTab, actorKey);
}

document.addEventListener('DOMContentLoaded', () => {
  const inboundAttr = getInboundAttribution();
  tagOutboundApifyLinks(inboundAttr);
  initAnalytics();

  document.querySelectorAll('a[data-track-section]').forEach((a) => {
    a.addEventListener('click', () => {
      const section = sanitizeToken(a.dataset.trackSection, 'portal');
      const target = sanitizeToken(a.dataset.trackTarget, 'link');
      trackEvent(`click/${section}/${target}`, `${section}: ${target}`);
    });
  });

  const estActor = document.getElementById('est-actor');
  const estRows = document.getElementById('est-rows');
  const estRowsNum = document.getElementById('est-rows-num');
  const estTier = document.getElementById('est-tier');
  const cfgActor = document.getElementById('cfg-actor');

  [estActor, estRows, estTier].forEach((el) => el.addEventListener('input', updateEstimator));
  estRowsNum.addEventListener('input', () => {
    const clamped = Math.max(100, Math.min(100000, Number(estRowsNum.value) || 100));
    estRows.value = clamped;
    updateEstimator();
  });
  cfgActor.addEventListener('change', updateCode);

  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.dataset.tab;
      updateCode();
    });
  });

  document.getElementById('copy-cfg').addEventListener('click', async () => {
    const text = document.getElementById('cfg-code').textContent;
    const actorKey = document.getElementById('cfg-actor').value;
    trackEvent(`click/mcp-copy/${activeTab}/${actorKey}`, `MCP Copy: ${activeTab} ${actorKey}`);
    try {
      await navigator.clipboard.writeText(text);
      const b = document.getElementById('copy-cfg');
      b.textContent = 'Copied!';
      setTimeout(() => (b.textContent = 'Copy'), 1500);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  });

  updateEstimator();
  updateCode();
  initLiveSamples(inboundAttr);
  initInquiryBuilder();
});

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function csvCell(val) {
  const s = val === null || val === undefined ? '' : String(val);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function initLiveSamples(inboundAttr) {
  const tabsEl = document.getElementById('sample-tabs');
  const metaEl = document.getElementById('sample-meta');
  const searchEl = document.getElementById('sample-search');
  const countEl = document.getElementById('sample-count');
  const headEl = document.getElementById('sample-thead');
  const bodyEl = document.getElementById('sample-tbody');
  const csvBtn = document.getElementById('sample-csv-btn');
  const runBtn = document.getElementById('sample-run-btn');
  if (!tabsEl || !metaEl || !headEl || !bodyEl) return;

  try {
    const res = await fetch('./samples/latest.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const datasets = Array.isArray(payload.datasets) ? payload.datasets : [];
    if (!datasets.length) throw new Error('No sample datasets found');

    let currentDs = datasets[0];
    let lastFiltered = currentDs.rows;

    const renderRows = () => {
      const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
      const filtered = q
        ? currentDs.rows.filter((row) =>
            currentDs.columns.some((c) => String(row[c.key] ?? '').toLowerCase().includes(q)),
          )
        : currentDs.rows;
      lastFiltered = filtered;
      const shown = filtered.slice(0, 15);
      if (countEl) {
        countEl.textContent = q
          ? `${filtered.length} / ${currentDs.rows.length} matched (showing ${shown.length})`
          : `${currentDs.rows.length} live rows (showing ${shown.length})`;
      }
      headEl.innerHTML = `<tr>${currentDs.columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('')}</tr>`;
      bodyEl.innerHTML = shown.length
        ? shown
            .map(
              (row) =>
                `<tr>${currentDs.columns
                  .map((c) => {
                    const raw = row[c.key];
                    const str = raw === null || raw === undefined ? '' : String(raw);
                    if (str.startsWith('https://')) {
                      return `<td><a href="${escapeHtml(str)}" target="_blank" rel="noopener">View ↗</a></td>`;
                    }
                    return `<td>${escapeHtml(str)}</td>`;
                  })
                  .join('')}</tr>`,
            )
            .join('')
        : `<tr><td colspan="${currentDs.columns.length}" style="text-align:center;color:var(--muted);padding:20px;">No rows match "${escapeHtml(q)}" in today’s preview — run the full dataset free on Apify to filter all live records.</td></tr>`;

      if (csvBtn) {
        csvBtn.textContent = q && filtered.length > 0
          ? `Download Filtered CSV (Top ${Math.min(10, filtered.length)})`
          : 'Download 10-Row CSV';
      }
    };

    const renderDataset = (ds) => {
      currentDs = ds;
      metaEl.textContent = `${ds.sourceLabel} · Updated ${payload.updatedDate || 'today'} · ${ds.freeAllowance}`;
      csvBtn.href = `./${ds.csvFile}`;
      csvBtn.setAttribute('download', ds.csvFile.split('/').pop());
      csvBtn.dataset.trackTarget = `csv_${ds.key}`;
      runBtn.href = ds.actorUrl;
      runBtn.dataset.trackTarget = `sample_run_${ds.key}`;
      renderRows();
      tagOutboundApifyLinks(inboundAttr);
    };

    tabsEl.innerHTML = datasets
      .map(
        (ds, i) =>
          `<button class="tab${i === 0 ? ' active' : ''}" data-sample-key="${escapeHtml(ds.key)}">${escapeHtml(ds.key.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()))}</button>`,
      )
      .join('');

    tabsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        tabsEl.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const picked = datasets.find((d) => d.key === btn.dataset.sampleKey);
        if (picked) {
          if (searchEl) searchEl.value = '';
          trackEvent(`click/sample-tab/${picked.key}`, `Sample Tab: ${picked.key}`);
          renderDataset(picked);
        }
      });
    });

    if (searchEl) {
      let filterTracked = false;
      searchEl.addEventListener('input', () => {
        renderRows();
        if (!filterTracked && searchEl.value.trim().length >= 2) {
          filterTracked = true;
          trackEvent(`click/sample-filter/${currentDs.key}`, `Sample Filter: ${currentDs.key}`);
        }
      });
    }

    csvBtn.addEventListener('click', (ev) => {
      const q = (searchEl ? searchEl.value : '').trim();
      trackEvent(`click/sample-download/${csvBtn.dataset.trackTarget}`, `Download CSV: ${csvBtn.dataset.trackTarget}`);
      if (q && lastFiltered.length > 0) {
        ev.preventDefault();
        const top10 = lastFiltered.slice(0, 10);
        const header = currentDs.columns.map((c) => csvCell(c.key)).join(',');
        const lines = top10.map((r) => currentDs.columns.map((c) => csvCell(r[c.key])).join(','));
        const blob = new Blob([[header, ...lines].join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentDs.key}-filtered-top10.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    });
    runBtn.addEventListener('click', () => {
      trackEvent(`click/sample-cta/${runBtn.dataset.trackTarget}`, `Sample CTA: ${runBtn.dataset.trackTarget}`);
    });

    renderDataset(datasets[0]);
  } catch {
    metaEl.textContent = 'Sample feed temporarily unavailable — use direct CSV links below or run free on Apify.';
  }
}

function initInquiryBuilder() {
  const registryEl = document.getElementById('inq-registry');
  const destEl = document.getElementById('inq-dest');
  const volEl = document.getElementById('inq-volume');
  const notesEl = document.getElementById('inq-notes');
  const emailBtn = document.getElementById('inq-email-btn');
  const copyBtn = document.getElementById('inq-copy-btn');
  const statusEl = document.getElementById('inq-status');
  if (!registryEl || !emailBtn || !copyBtn) return;

  const buildBrief = () => {
    const registry = registryEl.value.trim() || 'Custom public registry feed';
    const dest = destEl.value;
    const vol = volEl.value;
    const notes = notesEl.value.trim();
    const subject = `Open Registry Labs — Custom Feed Inquiry: ${registry}`;
    const body = [
      'Hi Open Registry Labs team,',
      '',
      `Target registry / data source: ${registry}`,
      `Delivery destination: ${dest}`,
      `Cadence & volume: ${vol}`,
      notes ? `Filters / requirements:\n${notes}` : 'Filters / requirements: (please advise)',
      '',
      'Sent privately from https://brianliwei.github.io/#custom-feeds',
    ].join('\n');
    return { subject, body };
  };

  const syncMailto = () => {
    const { subject, body } = buildBrief();
    emailBtn.href = `mailto:wei.brian.li@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  [registryEl, destEl, volEl, notesEl].forEach((el) => {
    el.addEventListener('input', syncMailto);
    el.addEventListener('change', syncMailto);
  });
  emailBtn.addEventListener('click', () => {
    syncMailto();
    trackEvent('click/custom_feeds/private_mailto_builder', 'Custom Feed Private Mailto');
    if (statusEl) statusEl.textContent = 'Opening prefilled email draft in your mail app…';
  });
  copyBtn.addEventListener('click', async () => {
    const { subject, body } = buildBrief();
    trackEvent('click/custom_feeds/copy_spec_brief', 'Custom Feed Copy Spec Brief');
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      if (statusEl) statusEl.textContent = 'Copied private brief to clipboard — email wei.brian.li@gmail.com anytime.';
    } catch {
      if (statusEl) statusEl.textContent = 'Please select and copy, or click Send via Email.';
    }
  });
  syncMailto();
}

