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
});
