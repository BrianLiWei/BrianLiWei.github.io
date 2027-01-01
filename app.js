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
