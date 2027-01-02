#!/usr/bin/env node
/**
 * Generates 10 programmatic SEO guide pages under guides/*.html, updates sitemap.xml & llms.txt.
 * Uses shared ../styles.css, ../app.js, GoatCounter tag, JSON-LD Article + FAQPage, and live sample tables.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GUIDES_DIR = join(ROOT, 'guides');
mkdirSync(GUIDES_DIR, { recursive: true });

const TODAY = new Date().toISOString().slice(0, 10);

const GUIDES = [
  {
    slug: 'sam-gov-api-without-api-key',
    title: 'SAM.gov API Without an API Key (No Login.gov Required)',
    metaDesc: 'Pull active SAM.gov federal contract opportunities and Contracting Officer emails without a Login.gov account or 10 req/day API key limit.',
    eyebrow: 'GovCon API Guide · Updated Daily',
    h1: 'How to Pull Live SAM.gov RFPs Without an API Key',
    lead: 'Skip the 10-requests-per-day public SAM.gov API ceiling and manual Login.gov setup. Query active solicitations, NAICS/PSC tags, SBA set-asides, and Contracting Officer emails/phones directly in JSON or CSV.',
    datasetKey: 'sam-gov',
    actorUrl: 'https://apify.com/open-registry-labs/us-sam-gov-contracts',
    actorLabel: 'us-sam-gov-contracts ($2.50/1k Free · ~2,000/mo free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-sam-gov-contracts',
    highlights: [
      'Zero Login.gov account or API key registration required.',
      'Enriches search rows with Contracting Officer names, emails, and direct phones.',
      'Filters by NAICS, PSC, SBA / 8A / SDVOSBC / WOSB set-asides, state, and response deadline.',
    ],
    curlBody: '{"query":"cybersecurity","activeOnly":true,"naicsCodes":["541512"],"includeFullDetails":true,"maxResults":25}',
    actorSlug: 'us-sam-gov-contracts',
    faqs: [
      ['Do I need a SAM.gov account to extract RFPs?', 'No. Open Registry Labs queries public SAM.gov search and detail endpoints directly with proper JSON content negotiation.'],
      ['How many federal contract leads are free each month?', 'Every Apify account includes $5/month free credits with no card required — enough for ~2,000 enriched SAM.gov opportunities.'],
    ],
  },
  {
    slug: 'sam-gov-cybersecurity-it-rfps',
    title: 'Active SAM.gov Cybersecurity & IT RFPs (NAICS 541511 / 541512)',
    metaDesc: 'Monitor active federal cybersecurity, cloud, and IT software RFPs from SAM.gov with Contracting Officer emails, direct phones, and deadlines.',
    eyebrow: 'GovCon Vertical · NAICS 541511 / 541512',
    h1: 'Active Federal Cybersecurity & IT RFPs Feed',
    lead: 'Track live DoD, DHS, VA, and civilian IT solicitations filtered by NAICS 541511, 541512, and 541519. Includes response deadlines, Place of Performance, set-asides, and direct Contracting Officer contact info.',
    datasetKey: 'sam-gov',
    actorUrl: 'https://apify.com/open-registry-labs/sam-gov-cybersecurity-it-rfps',
    actorLabel: 'Open Pre-Configured Cyber/IT RFP Preset',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-sam-gov-contracts',
    highlights: [
      'Pre-filtered to NAICS 541511 (Custom Programming), 541512 (Systems Design), and 541519.',
      'Pairs cleanly with daily n8n Slack/Discord alert workflows.',
      'Includes direct samUrl links for rapid capture qualification.',
    ],
    curlBody: '{"naicsCodes":["541511","541512","541519"],"activeOnly":true,"includeFullDetails":true,"maxResults":25}',
    actorSlug: 'us-sam-gov-contracts',
    faqs: [
      ['Can I filter to Sources Sought notices only?', 'Yes. Pass noticeTypes: ["r", "p"] to capture requirements before final RFP release.'],
      ['How fresh is the live sample below?', 'Refreshed automatically from SAM.gov active search index with zero cached dumps.'],
    ],
  },
  {
    slug: 'sec-form-d-startup-funding-list',
    title: 'Daily SEC Form D Startup Funding List (Auto-Excludes Hedge Funds)',
    metaDesc: 'Download daily newly funded US operating startups from SEC EDGAR Form D XML filings with raised USD amounts, CEOs, and phone numbers.',
    eyebrow: 'Startup Deal Flow · SEC EDGAR',
    h1: 'Daily Newly Funded US Startups (SEC Form D)',
    lead: 'More than half of raw SEC Form D filings are hedge funds, LPs, and SPVs. Our pure-HTTP EDGAR XML parser strips Pooled Investment Funds automatically so you only see real operating startups raising capital.',
    datasetKey: 'sec-form-d',
    actorUrl: 'https://apify.com/open-registry-labs/sec-form-d-startup-leads',
    actorLabel: 'sec-form-d-startup-leads ($3.00/1k Free · ~1,666/mo free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/sec-form-d-startup-leads',
    highlights: [
      'Auto-excludes Pooled Investment Fund filings before billing.',
      'Parses primary_doc.xml for CEO/signer names, phone numbers, total raised, and investor count.',
      'Catches raises weeks before press releases hit Crunchbase or TechCrunch.',
    ],
    curlBody: '{"lookbackDays":14,"states":["CA","NY","TX"],"excludePooledInvestmentFunds":true,"equityOnly":true,"maxResults":25}',
    actorSlug: 'sec-form-d-startup-leads',
    faqs: [
      ['Why filter out Pooled Investment Funds?', 'VC funds, hedge funds, and SPVs dominate raw Form D volume; excluding them saves budget and keeps outbound CRMs focused on operating startups.'],
      ['Are official SEC source URLs included?', 'Yes. Every record links to both the filing index page and raw primary_doc.xml.'],
    ],
  },
  {
    slug: 'sec-form-d-vs-crunchbase',
    title: 'SEC Form D vs Crunchbase for Outbound Startup Lead Generation',
    metaDesc: 'Compare SEC EDGAR Form D XML filings vs Crunchbase/PitchBook for speed, pricing ($3/1k vs $500+/mo), executive phone numbers, and API automation.',
    eyebrow: 'Comparison · Outbound Intelligence',
    h1: 'SEC Form D vs Crunchbase: Speed, Cost & Data Quality',
    lead: 'Crunchbase and PitchBook cost $500–$2,000+/month and rely heavily on delayed press releases. Official SEC Form D filings surface regulated capital raises within hours — at $3.00 per 1,000 validated operating startups.',
    datasetKey: 'sec-form-d',
    actorUrl: 'https://apify.com/open-registry-labs/sec-form-d-startup-leads',
    actorLabel: 'Try SEC Form D Free (~1,666 leads/mo)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/sec-form-d-startup-leads',
    highlights: [
      'Cost: ~$3.00/1k Pay-Per-Event (or free $5/mo tier) vs $6,000–$24,000/year SaaS contracts.',
      'Speed: Filed directly with the SEC within 15 days of first sale — often invisible on news sites.',
      'Verified phone & signer contact straight from official legal disclosures.',
    ],
    curlBody: '{"lookbackDays":7,"excludePooledInvestmentFunds":true,"minAmountSoldUsd":250000,"maxResults":25}',
    actorSlug: 'sec-form-d-startup-leads',
    faqs: [
      ['Does Form D replace Crunchbase completely?', 'For fresh US equity/debt funding signals with executive phone numbers, yes — and it pairs cleanly with B2B domain/email enrichment for outbound sequences.'],
      ['Is SEC Form D compliant for B2B research?', 'Yes. Form D is a publicly filed corporate disclosure hosted on SEC EDGAR under Fair Access rules.'],
    ],
  },
  {
    slug: 'us-solar-roofing-permits-api',
    title: 'US Solar & Roofing Permits API (6 Major US Metros)',
    metaDesc: 'Extract newly issued solar, roofing, HVAC, and electrical construction permits across Austin, NYC, Chicago, Seattle, SF, and LA in one JSON API.',
    eyebrow: 'Construction & Solar Leads · 6 US Metros',
    h1: 'US Solar, Roofing & HVAC Permits API',
    lead: 'Stop polling six incompatible municipal open-data portals. Pull normalized solar, roofing, HVAC, electrical, and commercial permits across Austin, NYC, Chicago, Seattle, San Francisco, and Los Angeles with balanced round-robin sampling.',
    datasetKey: 'us-permits',
    actorUrl: 'https://apify.com/open-registry-labs/us-solar-roofing-permit-leads',
    actorLabel: 'Open Solar & Roofing Preset (~2,500/mo free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-building-solar-permits',
    highlights: [
      'Parallel 6-city fetch completes in ~4.8s with per-city timeout isolation.',
      'Automatic trade classification: solar, roofing, hvac, electrical, plumbing, commercial, remodel.',
      'Austin returns contractor company names, contact names, and direct phone numbers.',
    ],
    curlBody: '{"cities":["austin","nyc","chicago","seattle","san_francisco","los_angeles"],"tradeCategories":["solar","roofing"],"lookbackDays":14,"maxResults":24}',
    actorSlug: 'us-building-solar-permits',
    faqs: [
      ['Do I need Socrata app tokens?', 'No. All six municipal SODA endpoints are queried automatically with zero logins or keys.'],
      ['Why round-robin sampling?', 'Prevents high-volume cities like NYC from drowning out Seattle, Chicago, or San Francisco in small runs.'],
    ],
  },
  {
    slug: 'austin-nyc-chicago-building-permits-csv',
    title: 'Austin, NYC & Chicago Building Permits CSV Download & API',
    metaDesc: 'Download a live free CSV sample of newly issued Austin, NYC, Chicago, Seattle, SF, and LA building permits — or automate daily exports via API.',
    eyebrow: 'Free Sample CSV · Construction Data',
    h1: 'Daily Building Permits CSV: Austin, NYC, Chicago & More',
    lead: 'Preview today’s newly issued municipal construction permits with valuation, permit type, address, and work scope — download the free sample CSV immediately or automate daily feeds via REST API and n8n.',
    datasetKey: 'us-permits',
    actorUrl: 'https://apify.com/open-registry-labs/us-building-solar-permits',
    actorLabel: 'us-building-solar-permits ($2.00/1k Free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-building-solar-permits',
    highlights: [
      'Clean RFC-4180 CSV ready for Excel, Google Sheets, Airtable, and CRM imports.',
      'Normalized estimatedCostUsd valuation for sorting $100k+ commercial projects.',
      'Includes lat/lng coordinates for map-based territory routing.',
    ],
    curlBody: '{"cities":["austin","nyc","chicago"],"lookbackDays":14,"minEstimatedCostUsd":25000,"maxResults":30}',
    actorSlug: 'us-building-solar-permits',
    faqs: [
      ['Can I filter to contractor phone numbers only?', 'Yes. Set withContractorOnly: true and target Austin or Chicago for maximum contractor contact coverage.'],
      ['How often is the free CSV refreshed?', 'Generated directly from official municipal Socrata open-data feeds on each automated refresh.'],
    ],
  },
  {
    slug: 'us-dental-clinic-npi-directory',
    title: 'US Dental Clinic NPI Directory & Practice Phones (CA, TX, FL)',
    metaDesc: 'Export active US dental practices (NPI-2) from the official CMS NPPES Registry v2.1 with practice phone numbers, addresses, and authorized officials.',
    eyebrow: 'Healthcare B2B · CMS NPPES v2.1',
    h1: 'US Dental Clinic NPI Directory with Phone Numbers',
    lead: 'Build targeted MedTech, dental SaaS, and supplier outreach lists straight from the official HHS CMS NPPES v2.1 registry — returning verified clinic phones, state licenses, addresses, and authorized official decision makers.',
    datasetKey: 'us-npi',
    actorUrl: 'https://apify.com/open-registry-labs/us-dental-clinic-npi-leads',
    actorLabel: 'Open US Dental Clinic Preset (~2,500/mo free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-healthcare-npi-leads',
    highlights: [
      'Active NPI-2 organizations only — no stale or deactivated clinics.',
      'Includes practicePhone, fax, mailing/practice address, and authorizedOfficialName.',
      'Avoids CMS Error 07 state-only crashes automatically.',
    ],
    curlBody: '{"states":["CA","TX","FL"],"taxonomies":["Dentist"],"enumerationType":"NPI-2","withPhoneOnly":true,"maxResults":50}',
    actorSlug: 'us-healthcare-npi-leads',
    faqs: [
      ['Can I pull chiropractic, PT, or dermatology clinics?', 'Yes. Pass any NUCC taxonomy description like "Physical Therapist", "Chiropractor", or "Dermatology".'],
      ['How much do 2,500 clinic records cost?', 'Covered completely inside Apify’s free $5/month credits ($2.00/1k Free, $1.40/1k Gold+).'],
    ],
  },
  {
    slug: 'cms-nppes-npi-api-guide',
    title: 'CMS NPPES NPI Registry v2.1 API Guide (Python, Node & MCP)',
    metaDesc: 'Complete guide to querying the official CMS NPPES NPI Registry v2.1 JSON API with pagination handling, taxonomy filters, and MCP AI agent integration.',
    eyebrow: 'Developer Tutorial · Healthcare API',
    h1: 'CMS NPPES NPI Registry v2.1 API Guide',
    lead: 'The official HHS NPPES v2.1 API is free and public, yet rejects state-only queries (Error 07) and caps pagination at limit=200 / skip<=1000. Wrap it once in a schema-validated Pay-Per-Event API and MCP server.',
    datasetKey: 'us-npi',
    actorUrl: 'https://apify.com/open-registry-labs/us-healthcare-npi-leads',
    actorLabel: 'us-healthcare-npi-leads ($2.00/1k Free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-healthcare-npi-leads',
    highlights: [
      'Automatic taxonomy fallback prevents Error 07 failures on broad state sweeps.',
      'Sub-second execution with strict Zod validation before billing.',
      'Native HTTP MCP server for Claude Desktop, Cursor, and autonomous research agents.',
    ],
    curlBody: '{"states":["NY"],"taxonomies":["Clinic/Center"],"enumerationType":"NPI-2","activeOnly":true,"maxResults":25}',
    actorSlug: 'us-healthcare-npi-leads',
    faqs: [
      ['Can I verify specific 10-digit NPI numbers?', 'Yes. Pass exact NPIs in the npiNumbers array for credentialing lookups.'],
      ['Are FHIR endpoints counted?', 'Yes. Interoperability endpoint counts are surfaced directly in each provider record.'],
    ],
  },
  {
    slug: 'uk-skilled-worker-visa-sponsors-london',
    title: 'UK Skilled Worker Visa Sponsors List (Daily GOV.UK CSV API)',
    metaDesc: 'Download a fresh sample or search 140,000+ UK Skilled Worker visa sponsor employers from the latest daily Home Office CSV register, deduplicated.',
    eyebrow: 'UK Recruiting & HR · Daily GOV.UK CSV',
    h1: 'UK Skilled Worker Visa Sponsors List (Auto-Updated Daily)',
    lead: 'Stop downloading stale hardcoded GOV.UK CSV links. Every run discovers today’s official Home Office Register of Licensed Sponsors, parses 140,000+ rows in under 2 seconds, and deduplicates multi-route employers.',
    datasetKey: 'uk-visa',
    actorUrl: 'https://apify.com/open-registry-labs/london-skilled-worker-visa-sponsors',
    actorLabel: 'Open London Sponsors Preset (~5,000/mo free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/uk-visa-sponsor-leads',
    highlights: [
      'Auto-discovers the rotating daily assets.publishing.service.gov.uk CSV URL.',
      'Deduplicates multiple visa routes per organisation + city to save fees.',
      'Cheapest verified registry API in our suite at $1.00/1k Free ($0.70/1k Gold+).',
    ],
    curlBody: '{"cities":["London"],"routes":["Skilled Worker"],"ratings":["A rating"],"deduplicateByCompany":true,"maxResults":100}',
    actorSlug: 'uk-visa-sponsor-leads',
    faqs: [
      ['Are Scale-up and Global Business Mobility routes included?', 'Yes. Filter any official Home Office route in the routes array.'],
      ['Can I check Manchester, Edinburgh, or Birmingham?', 'Yes. Replace cities or leave empty to scan all 140,000+ licensed UK employers.'],
    ],
  },
  {
    slug: 'gov-data-mcp-servers-claude-cursor',
    title: 'Public Government Data MCP Servers for Claude, Cursor & n8n',
    metaDesc: 'Connect 5 Official MCP Registry, Glama TDQS Grade A remote MCP servers for SAM.gov, SEC Form D, US Permits, CMS NPI, and UK Visa Sponsors.',
    eyebrow: 'AI Agents & MCP · Official Registry',
    h1: 'Government Registry MCP Servers for Claude & Cursor',
    lead: 'Equip Claude Desktop, Cursor, VS Code, or n8n AI agents with 5 live Streamable HTTP MCP servers backed by official public registries — published in the Official MCP Registry, PulseMCP, and Glama (TDQS Grade A).',
    datasetKey: 'sam-gov',
    actorUrl: 'https://apify.com/open-registry-labs',
    actorLabel: 'Browse All 5 MCP-Ready Actors',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-sam-gov-contracts',
    highlights: [
      'Indexed on Official MCP Registry (io.github.BrianLiWei/*), PulseMCP (5/5), and Glama (5/5 Healthy, Grade A).',
      'Zero local installation — remote Streamable HTTP endpoints run with your Apify $5/mo free credits.',
      'Compatible with OpenAPI / AI Catalog v0.9 and SEP-2127 server cards.',
    ],
    curlBody: '{"query":"software","activeOnly":true,"includeFullDetails":true,"maxResults":10}',
    actorSlug: 'us-sam-gov-contracts',
    faqs: [
      ['Where can I generate MCP JSON configs for Claude or Cursor?', 'Use the interactive 6-client MCP Config Generator on our homepage at brianliwei.github.io/#setup.'],
      ['Are spend caps enforced when AI agents invoke tools?', 'Yes. Strict Zod validation runs before billing and caller maxTotalChargeUsd caps stop runs cleanly.'],
    ],
  },
];

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function buildHtml(g) {
  const canonical = `https://brianliwei.github.io/guides/${g.slug}.html`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: g.h1,
        description: g.metaDesc,
        dateModified: TODAY,
        author: { '@type': 'Organization', name: 'Open Registry Labs', url: 'https://brianliwei.github.io/' },
        mainEntityOfPage: canonical,
      },
      {
        '@type': 'FAQPage',
        mainEntity: g.faqs.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(g.title)} | Open Registry Labs</title>
  <meta name="description" content="${escHtml(g.metaDesc)}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escHtml(g.title)}" />
  <meta property="og:description" content="${escHtml(g.metaDesc)}" />
  <meta property="og:url" content="${canonical}" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <header class="nav">
    <div class="container nav-inner">
      <a class="brand" href="../"><span class="brand-dot"></span> Open Registry Labs</a>
      <nav class="nav-links">
        <a href="../#catalog">APIs &amp; MCPs</a>
        <a href="../#samples">Live Samples</a>
        <a href="../#guides">Guides</a>
        <a href="../#custom-feeds">Custom Feeds</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="hero" style="padding-bottom:36px;">
      <div class="container">
        <span class="eyebrow">${escHtml(g.eyebrow)}</span>
        <h1 style="font-size:clamp(2rem,4vw,3rem);">${escHtml(g.h1)}</h1>
        <p class="hero-sub">${escHtml(g.lead)}</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="${g.actorUrl}" target="_blank" rel="noopener" data-track-section="guide_cta" data-track-target="${g.slug}">${escHtml(g.actorLabel)}</a>
          <a class="btn" href="../#samples" data-track-section="guide_nav" data-track-target="download_csv">Download Free Sample CSV</a>
          <a class="btn btn-gold" href="../#custom-feeds" data-track-section="guide_cta" data-track-target="custom_feed">Request Custom Feed</a>
        </div>
      </div>
    </section>

    <section style="padding-top:24px;">
      <div class="container">
        <div class="card" style="margin-bottom:28px;">
          <h2 style="margin-top:0;">Key Capabilities</h2>
          <ul style="margin:12px 0 0;padding-left:20px;line-height:1.8;">
            ${g.highlights.map((h) => `<li>${escHtml(h)}</li>`).join('\n            ')}
          </ul>
        </div>

        <div class="section-head">
          <div>
            <h2>Live Sample Preview (Auto-Refreshed)</h2>
            <p id="guide-sample-meta">Loading fresh sample rows from official public endpoints…</p>
          </div>
          <a id="guide-csv-btn" class="btn" href="../samples/${g.datasetKey}-sample.csv" download data-track-section="guide_sample" data-track-target="${g.datasetKey}_csv">Download CSV</a>
        </div>
        <div class="table-wrap" style="margin-bottom:32px;">
          <table id="guide-sample-table">
            <thead><tr><th>Loading…</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>

        <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;margin-bottom:32px;">
          <div class="card">
            <h3 style="margin-top:0;">cURL Quick Start</h3>
            <pre style="overflow-x:auto;padding:14px;border-radius:10px;background:rgba(15,23,42,.85);font-size:13px;"><code>curl -sS -X POST \\
  "https://api.apify.com/v2/acts/open-registry-labs~${g.actorSlug}/run-sync-get-dataset-items" \\
  -H "Authorization: Bearer $APIFY_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '${g.curlBody}'</code></pre>
          </div>
          <div class="card">
            <h3 style="margin-top:0;">MCP Server Config (Claude / Cursor)</h3>
            <pre style="overflow-x:auto;padding:14px;border-radius:10px;background:rgba(15,23,42,.85);font-size:13px;"><code>{
  "mcpServers": {
    "${g.actorSlug}": {
      "type": "http",
      "url": "${g.mcpUrl}"
    }
  }
}</code></pre>
          </div>
        </div>

        <h2>Frequently Asked Questions</h2>
        ${g.faqs.map(([q, a]) => `<details open><summary>${escHtml(q)}</summary><p>${escHtml(a)}</p></details>`).join('\n        ')}

        <p style="margin-top:32px;opacity:.85;"><a href="../">← Back to Open Registry Labs Hub</a></p>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-grid">
      <div>© 2026–2027 Open Registry Labs · Independent tool indexing public registries · Not affiliated with any government agency</div>
      <div style="display:flex;flex-wrap:wrap;gap:16px;">
        <a href="https://apify.com/open-registry-labs" target="_blank" rel="noopener">Apify</a>
        <a href="https://github.com/BrianLiWei/open-registry-mcp" target="_blank" rel="noopener">GitHub</a>
        <a href="../llms.txt">llms.txt</a>
      </div>
    </div>
  </footer>

  <script>
    (async () => {
      try {
        const res = await fetch('../samples/latest.json');
        const payload = await res.json();
        const ds = (payload.datasets || []).find((d) => d.key === '${g.datasetKey}');
        if (!ds) return;
        const meta = document.getElementById('guide-sample-meta');
        if (meta) meta.textContent = ds.sourceLabel + ' · Updated ' + payload.updatedDate + ' (' + ds.rowCount + ' preview rows)';
        const tbl = document.getElementById('guide-sample-table');
        const cols = ds.columns.slice(0, 6);
        tbl.querySelector('thead').innerHTML = '<tr>' + cols.map((c) => '<th>' + c.label + '</th>').join('') + '</tr>';
        tbl.querySelector('tbody').innerHTML = ds.rows.slice(0, 8).map((r) =>
          '<tr>' + cols.map((c) => {
            const v = r[c.key] ?? '';
            const txt = String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
            return '<td>' + (String(v).startsWith('https://') ? '<a href="' + txt + '" target="_blank" rel="noopener">Link ↗</a>' : txt) + '</td>';
          }).join('') + '</tr>'
        ).join('');
      } catch (e) {
        const meta = document.getElementById('guide-sample-meta');
        if (meta) meta.textContent = 'Live preview temporarily unavailable — use the CSV link above.';
      }
    })();
  </script>
  <script data-goatcounter="https://openregistrylabs.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
  <script src="../app.js"></script>
</body>
</html>
`;
}

for (const g of GUIDES) {
  const outPath = join(GUIDES_DIR, `${g.slug}.html`);
  writeFileSync(outPath, buildHtml(g), 'utf8');
  console.log('[guide]', outPath);
}

// Update sitemap.xml (14 URLs)
const urls = [
  { loc: 'https://brianliwei.github.io/', priority: '1.0', freq: 'daily' },
  { loc: 'https://brianliwei.github.io/samples/latest.json', priority: '0.8', freq: 'daily' },
  { loc: 'https://brianliwei.github.io/llms.txt', priority: '0.8', freq: 'weekly' },
  { loc: 'https://brianliwei.github.io/.well-known/ai-catalog.json', priority: '0.8', freq: 'weekly' },
  ...GUIDES.map((g) => ({
    loc: `https://brianliwei.github.io/guides/${g.slug}.html`,
    priority: '0.9',
    freq: 'daily',
  })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
  .join('\n')}\n</urlset>\n`;
writeFileSync(join(ROOT, 'sitemap.xml'), sitemap, 'utf8');
console.log(`[sitemap] ${urls.length} URLs written`);
