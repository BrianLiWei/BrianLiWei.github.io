#!/usr/bin/env node
/**
 * Generates 66 programmatic SEO guide pages under guides/*.html,
 * a crawlable hub page at guides/index.html, and a 71-URL sitemap.xml.
 * Preserves all 10 original guide slugs verbatim (zero broken URLs).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GUIDES_DIR = join(ROOT, 'guides');
mkdirSync(GUIDES_DIR, { recursive: true });

const TODAY = new Date().toISOString().slice(0, 10);

function samGuide(slug, topic, kw, curlObj, taskSlug, descExtra = '') {
  return {
    category: 'SAM.gov Federal Contracts',
    slug,
    title: `SAM.gov ${topic} RFPs & CO Emails (No API Key)`,
    metaDesc: `Track active SAM.gov ${topic} federal contracts, solicitations, and Contracting Officer emails without a Login.gov API key. ${descExtra}`.trim().slice(0, 158),
    eyebrow: `SAM.gov Vertical · ${topic}`,
    h1: `Active SAM.gov ${topic} RFPs & Solicitations`,
    lead: `Skip the 10 req/day SAM.gov API ceiling. Pull live ${topic} federal opportunities with Contracting Officer emails, direct phones, NAICS/PSC codes, and deadlines — plus stateless excludeIds and incremental diff support for daily alerts.`,
    datasetKey: 'sam-gov',
    filterKeyword: kw,
    actorUrl: taskSlug
      ? `https://apify.com/open-registry-labs/us-sam-gov-contracts/examples/${taskSlug}`
      : 'https://apify.com/open-registry-labs/us-sam-gov-contracts',
    actorLabel: taskSlug ? `Open ${topic} Preset (~2,000/mo free)` : 'us-sam-gov-contracts ($2.50/1k Free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-sam-gov-contracts',
    actorSlug: 'us-sam-gov-contracts',
    highlights: [
      `Pre-targeted for ${topic} federal procurement opportunities and award notices.`,
      'Enriches Contracting Officer emails, phones, Place of Performance, and SBA set-asides.',
      'Supports onlyNewSinceLastRun / excludeIds so scheduled daily n8n & Clay runs bill only new notices.',
    ],
    curlBody: JSON.stringify(curlObj),
    faqs: [
      [`Do I need a Login.gov key for ${topic} SAM.gov RFPs?`, 'No. Open Registry Labs queries public SAM.gov search and detail endpoints directly with zero API key setup.'],
      ['Can I receive only newly posted RFPs every morning?', 'Yes. Pass excludeIds (or onlyNewSinceLastRun: true with a scheduled store) inside Apify, n8n, or a Clay Source (HTTP API as Source or Import data from Apify Actor).'],
    ],
  };
}

function formDGuide(slug, topic, kw, curlObj, taskSlug) {
  return {
    category: 'SEC Form D Startup Funding',
    slug,
    title: `${topic} Startup Funding Leads (SEC Form D XML)`,
    metaDesc: `Daily newly funded ${topic} operating startups parsed from SEC EDGAR Form D filings — auto-excludes hedge funds & SPVs. Includes CEOs, phones & raised USD.`,
    eyebrow: `SEC Form D · ${topic}`,
    h1: `Daily ${topic} Funded Startups (SEC Form D)`,
    lead: `More than half of raw SEC Form D filings are hedge funds, LPs, and SPVs. Our pure-HTTP parser filters out Pooled Investment Funds automatically so ${topic} outbound teams only pay for operating startups.`,
    datasetKey: 'sec-form-d',
    filterKeyword: kw,
    actorUrl: taskSlug
      ? `https://apify.com/open-registry-labs/sec-form-d-startup-leads/examples/${taskSlug}`
      : 'https://apify.com/open-registry-labs/sec-form-d-startup-leads',
    actorLabel: taskSlug ? `Open ${topic} Preset (~1,666/mo free)` : 'sec-form-d-startup-leads ($3.00/1k Free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/sec-form-d-startup-leads',
    actorSlug: 'sec-form-d-startup-leads',
    highlights: [
      `Automatically filters out hedge funds, VC funds, and SPVs for ${topic} deal flow.`,
      'Extracts totalAmountSoldUsd, investor count, executive names, and issuer phone numbers from primary_doc.xml.',
      'Pairs directly with Clay HTTP API enrichment and B2B MX/SPF/DMARC domain verification.',
    ],
    curlBody: JSON.stringify(curlObj),
    faqs: [
      [`How fast do ${topic} raises appear after filing?`, 'SEC EDGAR publishes Form D XML filings within minutes; pulling daily surfaces raises weeks before press releases hit Crunchbase.'],
      ['Can I skip filings I already exported yesterday?', 'Yes. Pass excludeIds (accession numbers) or enable onlyNewSinceLastRun for zero-duplicate daily pipelines.'],
    ],
  };
}

function permitGuide(slug, topic, kw, curlObj, taskSlug) {
  return {
    category: 'US Building & Solar Permits',
    slug,
    title: `${topic} Permits API & Free CSV Sample`,
    metaDesc: `Pull newly issued ${topic} building, solar, roofing, and commercial permits from municipal Socrata SODA APIs in one normalized JSON/CSV feed.`,
    eyebrow: `Municipal Permits · ${topic}`,
    h1: `${topic} Building Permits API & CSV Feed`,
    lead: `Skip inconsistent city open-data portals. Extract normalized ${topic} permits with valuation, trade tags, issue date, street address, and contractor contact fields in under 5 seconds.`,
    datasetKey: 'us-permits',
    filterKeyword: kw,
    actorUrl: taskSlug
      ? `https://apify.com/open-registry-labs/us-building-solar-permits/examples/${taskSlug}`
      : 'https://apify.com/open-registry-labs/us-building-solar-permits',
    actorLabel: taskSlug ? `Open ${topic} Preset (~2,500/mo free)` : 'us-building-solar-permits ($2.00/1k Free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-building-solar-permits',
    actorSlug: 'us-building-solar-permits',
    highlights: [
      'Parallel 6-metro Socrata SODA engine completes in ~4.8s with per-city timeout isolation.',
      'Normalized estimatedCostUsd valuation, trade classification tags, and lat/lng coordinates.',
      'Export RFC-4180 CSV directly for Excel, Google Sheets, HubSpot, or Clay outbound campaigns.',
    ],
    curlBody: JSON.stringify(curlObj),
    faqs: [
      ['Do I need Socrata app tokens?', 'No. All six municipal open-data feeds are queried automatically over plain HTTP.'],
      ['Can I filter for high-valuation commercial jobs only?', 'Yes. Set minEstimatedCostUsd (e.g., 100000) to prioritize commercial contractors and solar/HVAC installers.'],
    ],
  };
}

function npiGuide(slug, topic, kw, curlObj, taskSlug) {
  return {
    category: 'US Healthcare NPI Registry',
    slug,
    title: `${topic} NPI Directory & Phone Numbers API`,
    metaDesc: `Extract active ${topic} organizations (NPI-2) from the official CMS NPPES v2.1 registry with phone/fax numbers, specialties, and authorized officials.`,
    eyebrow: `CMS NPPES v2.1 · ${topic}`,
    h1: `${topic} NPI Directory & Authorized Officials`,
    lead: `Build verified ${topic} outreach lists from 8M+ active CMS NPPES v2.1 records without hitting Error 07 state-only crashes. Includes practice phones, fax, addresses, and authorized official decision makers.`,
    datasetKey: 'us-npi',
    filterKeyword: kw,
    actorUrl: taskSlug
      ? `https://apify.com/open-registry-labs/us-healthcare-npi-leads/examples/${taskSlug}`
      : 'https://apify.com/open-registry-labs/us-healthcare-npi-leads',
    actorLabel: taskSlug ? `Open ${topic} Preset (~2,500/mo free)` : 'us-healthcare-npi-leads ($2.00/1k Free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/us-healthcare-npi-leads',
    actorSlug: 'us-healthcare-npi-leads',
    highlights: [
      `Active NPI-2 ${topic} records with practicePhone, fax, and authorizedOfficialName.`,
      'Sub-second CMS v2.1 execution with built-in Error 07 taxonomy fallback.',
      'Free $5/mo Apify credit covers ~2,500 verified clinic leads every month.',
    ],
    curlBody: JSON.stringify(curlObj),
    faqs: [
      ['Can I target specific states or ZIP prefixes?', 'Yes. Filter by states, cities, postalCodes, and NUCC taxonomy descriptions.'],
      ['Is billing protected against malformed records?', 'Yes. Strict Zod validation runs before every Pay-Per-Event charge fires.'],
    ],
  };
}

function ukVisaGuide(slug, topic, kw, curlObj, taskSlug) {
  return {
    category: 'UK Visa Sponsor Register',
    slug,
    title: `${topic} UK Visa Sponsor Employers (Daily CSV API)`,
    metaDesc: `Filter 140,000+ licensed UK visa sponsor employers for ${topic} from the auto-discovered daily Home Office GOV.UK register, deduplicated.`,
    eyebrow: `UK Home Office · ${topic}`,
    h1: `${topic} UK Visa Sponsor Employers List`,
    lead: `Automatically discovers today’s rotating GOV.UK Register of Licensed Sponsors CSV, deduplicates multi-route employers, and filters A-rated ${topic} sponsors in under 2 seconds.`,
    datasetKey: 'uk-visa',
    filterKeyword: kw,
    actorUrl: taskSlug
      ? `https://apify.com/open-registry-labs/uk-visa-sponsor-leads/examples/${taskSlug}`
      : 'https://apify.com/open-registry-labs/uk-visa-sponsor-leads',
    actorLabel: taskSlug ? `Open ${topic} Preset (~5,000/mo free)` : 'uk-visa-sponsor-leads ($1.00/1k Free)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/uk-visa-sponsor-leads',
    actorSlug: 'uk-visa-sponsor-leads',
    highlights: [
      'Dynamically resolves the daily assets.publishing.service.gov.uk CSV URL.',
      'Deduplicates company + city combinations so you never pay twice for multi-route licences.',
      'Lowest cost in our suite: $1.00/1k Free ($0.70/1k Gold+, ~5,000/mo free).',
    ],
    curlBody: JSON.stringify(curlObj),
    faqs: [
      ['Does this include Skilled Worker and Scale-up routes?', 'Yes. Pass any official Home Office route in the routes array.'],
      ['Can I cross-check directors for UK sponsors?', 'Yes. Chain organisation names into our UK Companies House API for active director profiles.'],
    ],
  };
}

const GUIDES = [
  // === 10 ORIGINAL SLUGS (PRESERVED VERBATIM) ===
  {
    category: 'SAM.gov Federal Contracts',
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
    actorSlug: 'us-sam-gov-contracts',
    highlights: [
      'Zero Login.gov account or API key registration required.',
      'Enriches search rows with Contracting Officer names, emails, and direct phones.',
      'Supports incremental excludeIds / onlyNewSinceLastRun monitoring for daily alerts.',
    ],
    curlBody: '{"query":"cybersecurity","activeOnly":true,"naicsCodes":["541512"],"includeFullDetails":true,"maxResults":25}',
    faqs: [
      ['Do I need a SAM.gov account to extract RFPs?', 'No. Open Registry Labs queries public SAM.gov search and detail endpoints directly with proper JSON content negotiation.'],
      ['How many federal contract leads are free each month?', 'Every Apify account includes $5/month free credits with no card required — enough for ~2,000 enriched SAM.gov opportunities.'],
    ],
  },
  samGuide('sam-gov-cybersecurity-it-rfps', 'Cybersecurity & IT', 'cyber', { naicsCodes: ['541511', '541512', '541519'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-cybersecurity-it-rfps'),
  {
    category: 'SEC Form D Startup Funding',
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
    actorSlug: 'sec-form-d-startup-leads',
    highlights: [
      'Auto-excludes Pooled Investment Fund filings before billing.',
      'Parses primary_doc.xml for CEO/signer names, phone numbers, total raised, and investor count.',
      'Catches raises weeks before press releases hit Crunchbase or TechCrunch.',
    ],
    curlBody: '{"lookbackDays":14,"states":["CA","NY","TX"],"excludePooledInvestmentFunds":true,"equityOnly":true,"maxResults":25}',
    faqs: [
      ['Why filter out Pooled Investment Funds?', 'VC funds, hedge funds, and SPVs dominate raw Form D volume; excluding them saves budget and keeps outbound CRMs focused on operating startups.'],
      ['Are official SEC source URLs included?', 'Yes. Every record links to both the filing index page and raw primary_doc.xml.'],
    ],
  },
  {
    category: 'SEC Form D Startup Funding',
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
    actorSlug: 'sec-form-d-startup-leads',
    highlights: [
      'Cost: ~$3.00/1k Pay-Per-Event (or free $5/mo tier) vs $6,000–$24,000/year SaaS contracts.',
      'Speed: Filed directly with the SEC within 15 days of first sale — often invisible on news sites.',
      'Verified phone & signer contact straight from official legal disclosures.',
    ],
    curlBody: '{"lookbackDays":7,"excludePooledInvestmentFunds":true,"minAmountSoldUsd":250000,"maxResults":25}',
    faqs: [
      ['Does Form D replace Crunchbase completely?', 'For fresh US equity/debt funding signals with executive phone numbers, yes — and it pairs cleanly with B2B domain/email enrichment for outbound sequences.'],
      ['Is SEC Form D compliant for B2B research?', 'Yes. Form D is a publicly filed corporate disclosure hosted on SEC EDGAR under Fair Access rules.'],
    ],
  },
  permitGuide('us-solar-roofing-permits-api', 'US Solar & Roofing', 'solar', { cities: ['austin', 'nyc', 'chicago', 'seattle', 'san_francisco', 'los_angeles'], tradeCategories: ['solar', 'roofing'], lookbackDays: 14, maxResults: 24 }, 'us-solar-roofing-permit-leads'),
  permitGuide('austin-nyc-chicago-building-permits-csv', 'Austin, NYC & Chicago', 'Austin', { cities: ['austin', 'nyc', 'chicago'], lookbackDays: 14, minEstimatedCostUsd: 25000, maxResults: 30 }, 'austin-chicago-contractor-phone-permits'),
  npiGuide('us-dental-clinic-npi-directory', 'US Dental Clinic', 'Dental', { states: ['CA', 'TX', 'FL'], taxonomies: ['Dentist'], enumerationType: 'NPI-2', withPhoneOnly: true, maxResults: 50 }, 'us-dental-clinic-npi-leads'),
  {
    category: 'US Healthcare NPI Registry',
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
    actorSlug: 'us-healthcare-npi-leads',
    highlights: [
      'Automatic taxonomy fallback prevents Error 07 failures on broad state sweeps.',
      'Sub-second execution with strict Zod validation before billing.',
      'Native HTTP MCP server for Claude Desktop, Cursor, and autonomous research agents.',
    ],
    curlBody: '{"states":["NY"],"taxonomies":["Clinic/Center"],"enumerationType":"NPI-2","activeOnly":true,"maxResults":25}',
    faqs: [
      ['Can I verify specific 10-digit NPI numbers?', 'Yes. Pass exact NPIs in the npiNumbers array for credentialing lookups.'],
      ['Are FHIR endpoints counted?', 'Yes. Interoperability endpoint counts are surfaced directly in each provider record.'],
    ],
  },
  ukVisaGuide('uk-skilled-worker-visa-sponsors-london', 'London Skilled Worker', 'London', { cities: ['London'], routes: ['Skilled Worker'], ratings: ['A rating'], deduplicateByCompany: true, maxResults: 100 }, 'london-skilled-worker-visa-sponsors'),
  {
    category: 'AI Agents, MCP & Clay',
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
    actorSlug: 'us-sam-gov-contracts',
    highlights: [
      'Indexed on Official MCP Registry (io.github.BrianLiWei/*), PulseMCP (5/5), and Glama (5/5 Healthy, Grade A).',
      'Zero local installation — remote Streamable HTTP endpoints run with your Apify $5/mo free credits.',
      'Compatible with OpenAPI / AI Catalog v0.9 and SEP-2127 server cards.',
    ],
    curlBody: '{"query":"software","activeOnly":true,"includeFullDetails":true,"maxResults":10}',
    faqs: [
      ['Where can I generate MCP JSON configs for Claude or Cursor?', 'Use the interactive 6-client MCP & Clay Config Generator on our homepage at brianliwei.github.io/#setup.'],
      ['Are spend caps enforced when AI agents invoke tools?', 'Yes. Strict Zod validation runs before billing and caller maxTotalChargeUsd caps stop runs cleanly.'],
    ],
  },

  // === 14 NEW SAM.GOV GUIDES (16 TOTAL) ===
  samGuide('sam-gov-dod-defense-contracts', 'DoD & Defense', 'AIR FORCE', { query: 'defense', activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-dod-defense-contracts'),
  samGuide('sam-gov-construction-engineering-rfps', 'Construction & Civil Engineering', 'Construction', { naicsCodes: ['236220', '237310'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-construction-engineering-rfps'),
  samGuide('sam-gov-healthcare-medical-contracts', 'Healthcare, VA & Medical', 'VETERANS', { query: 'medical', activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-healthcare-medical-contracts'),
  samGuide('sam-gov-ai-cloud-software-rfps', 'AI, Cloud & Software', 'software', { query: 'cloud software', activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-ai-cloud-software-rfps'),
  samGuide('sam-gov-sdvosb-veteran-contracts', 'SDVOSB Veteran Set-Aside', 'veteran', { setAsides: ['SDVOSBC'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-sdvosb-veteran-contracts'),
  samGuide('sam-gov-small-business-set-aside-rfps', 'Small Business Set-Aside', 'maintenance', { setAsides: ['SBA'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-small-business-set-aside-contracts'),
  samGuide('sam-gov-sources-sought-early-leads', 'Sources Sought & Presolicitations', 'Sources', { noticeTypes: ['r', 'p'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-sources-sought-early-leads'),
  samGuide('sam-gov-dmv-va-md-dc-contracts', 'DMV (VA, MD, DC)', 'NAVY', { states: ['VA', 'MD', 'DC'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-virginia-maryland-dc-rfps'),
  samGuide('sam-gov-texas-federal-contracts', 'Texas Federal', 'Texas', { states: ['TX'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, ''),
  samGuide('sam-gov-california-federal-contracts', 'California Federal', 'California', { states: ['CA'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, ''),
  samGuide('sam-gov-florida-federal-contracts', 'Florida Federal', 'Florida', { states: ['FL'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, ''),
  samGuide('sam-gov-logistics-supply-chain-rfps', 'Logistics & Freight', 'supply', { query: 'logistics', activeOnly: true, includeFullDetails: true, maxResults: 25 }, ''),
  samGuide('sam-gov-facilities-maintenance-contracts', 'Facilities Maintenance', 'repair', { naicsCodes: ['561210', '238220'], activeOnly: true, includeFullDetails: true, maxResults: 25 }, ''),
  samGuide('sam-gov-n8n-daily-rfp-alerts', 'n8n Daily Slack/Discord Alerts', 'solicitation', { activeOnly: true, onlyNewSinceLastRun: true, includeFullDetails: true, maxResults: 20 }, ''),

  // === 14 NEW SEC FORM D GUIDES (16 TOTAL) ===
  formDGuide('california-tech-startup-funding-form-d', 'California Tech', 'CA', { states: ['CA'], industryGroups: ['Other Technology'], excludePooledInvestmentFunds: true, maxResults: 25 }, 'california-tech-startup-funding-leads'),
  formDGuide('new-york-fintech-startup-funding-form-d', 'New York Fintech', 'NY', { states: ['NY'], excludePooledInvestmentFunds: true, maxResults: 25 }, 'new-york-fintech-startup-form-d-leads'),
  formDGuide('texas-austin-dallas-startup-funding-form-d', 'Texas (Austin & Dallas)', 'TX', { states: ['TX'], excludePooledInvestmentFunds: true, maxResults: 25 }, 'texas-startup-funding-form-d-leads'),
  formDGuide('massachusetts-biotech-form-d-filings', 'Massachusetts Biotech', 'MA', { states: ['MA'], industryGroups: ['Biotechnology'], excludePooledInvestmentFunds: true, maxResults: 25 }, 'boston-massachusetts-biotech-form-d-leads'),
  formDGuide('florida-startup-funding-form-d', 'Florida', 'FL', { states: ['FL'], excludePooledInvestmentFunds: true, maxResults: 25 }, ''),
  formDGuide('washington-seattle-startup-funding-form-d', 'Washington & Seattle', 'WA', { states: ['WA'], excludePooledInvestmentFunds: true, maxResults: 25 }, ''),
  formDGuide('illinois-chicago-startup-funding-form-d', 'Illinois & Chicago', 'IL', { states: ['IL'], excludePooledInvestmentFunds: true, maxResults: 25 }, ''),
  formDGuide('colorado-denver-startup-funding-form-d', 'Colorado & Denver', 'CO', { states: ['CO'], excludePooledInvestmentFunds: true, maxResults: 25 }, ''),
  formDGuide('georgia-atlanta-startup-funding-form-d', 'Georgia & Atlanta', 'GA', { states: ['GA'], excludePooledInvestmentFunds: true, maxResults: 25 }, ''),
  formDGuide('north-carolina-startup-funding-form-d', 'North Carolina', 'NC', { states: ['NC'], excludePooledInvestmentFunds: true, maxResults: 25 }, ''),
  formDGuide('us-ai-saas-startup-funding-form-d', 'US AI & SaaS', 'AI', { query: 'AI', excludePooledInvestmentFunds: true, maxResults: 25 }, 'us-ai-saas-startup-funding-leads'),
  formDGuide('us-biotech-healthcare-form-d-raises', 'US Biotech & Healthcare', 'Bio', { industryGroups: ['Biotechnology', 'Other Health Care'], excludePooledInvestmentFunds: true, maxResults: 25 }, 'us-biotech-healthcare-form-d-filings'),
  formDGuide('us-energy-cleantech-form-d-raises', 'US Energy & Cleantech', 'Energy', { industryGroups: ['Energy'], excludePooledInvestmentFunds: true, maxResults: 25 }, 'us-energy-cleantech-form-d-filings'),
  formDGuide('us-seed-series-a-b-form-d-raises', 'US Seed, Series A & B ($1M+)', '', { minAmountSoldUsd: 1000000, equityOnly: true, excludePooledInvestmentFunds: true, maxResults: 25 }, 'weekly-us-seed-series-a-startup-leads'),

  // === 11 NEW US BUILDING PERMITS GUIDES (13 TOTAL) ===
  permitGuide('austin-texas-solar-permits-api', 'Austin, TX Solar', 'Austin', { cities: ['austin'], tradeCategories: ['solar'], lookbackDays: 30, maxResults: 30 }, 'austin-texas-solar-building-permits'),
  permitGuide('nyc-commercial-dob-permits-api', 'New York City Commercial (DOB)', 'NYC', { cities: ['nyc'], tradeCategories: ['commercial'], lookbackDays: 14, maxResults: 30 }, 'nyc-commercial-construction-permits'),
  permitGuide('chicago-electrical-hvac-permits-api', 'Chicago Electrical & HVAC', 'Chicago', { cities: ['chicago'], tradeCategories: ['electrical', 'hvac'], lookbackDays: 14, maxResults: 30 }, 'chicago-electrical-hvac-permits'),
  permitGuide('seattle-residential-remodel-permits-api', 'Seattle Remodel & Valuation', 'Seattle', { cities: ['seattle'], tradeCategories: ['remodel'], lookbackDays: 14, maxResults: 30 }, 'seattle-residential-remodel-permits'),
  permitGuide('san-francisco-building-permits-api', 'San Francisco', 'SF', { cities: ['san_francisco'], lookbackDays: 14, maxResults: 30 }, 'san-francisco-building-permits-api'),
  permitGuide('los-angeles-solar-construction-permits-api', 'Los Angeles Solar & Construction', 'LA', { cities: ['los_angeles'], tradeCategories: ['solar'], lookbackDays: 14, maxResults: 30 }, 'los-angeles-solar-construction-permits'),
  permitGuide('us-roofing-permits-6-metros-api', '6-Metro US Roofing', 'roof', { tradeCategories: ['roofing'], lookbackDays: 14, maxResults: 30 }, 'us-solar-roofing-permit-leads'),
  permitGuide('us-commercial-hvac-permits-api', 'Commercial HVAC', 'hvac', { tradeCategories: ['hvac'], lookbackDays: 14, maxResults: 30 }, ''),
  permitGuide('high-value-commercial-construction-permits-api', '$100k+ Commercial Construction', 'commercial', { minEstimatedCostUsd: 100000, lookbackDays: 30, maxResults: 30 }, 'high-value-commercial-construction-permits'),
  permitGuide('contractor-phone-building-permits-api', 'Contractor Phone Numbers', 'permit', { cities: ['austin', 'chicago'], withContractorOnly: true, lookbackDays: 14, maxResults: 30 }, 'austin-chicago-contractor-phone-permits'),
  permitGuide('ev-charger-electrical-permits-api', 'EV Charger & Electrical', 'electric', { tradeCategories: ['electrical'], lookbackDays: 14, maxResults: 30 }, ''),

  // === 7 NEW US HEALTHCARE NPI GUIDES (9 TOTAL) ===
  npiGuide('texas-medical-clinic-npi-directory', 'Texas Medical Clinic', 'TX', { states: ['TX'], taxonomies: ['Clinic/Center'], enumerationType: 'NPI-2', maxResults: 50 }, 'texas-medical-clinic-npi-leads'),
  npiGuide('florida-dental-clinic-npi-directory', 'Florida Dental Clinic', 'Dental', { states: ['FL'], taxonomies: ['Dentist'], enumerationType: 'NPI-2', maxResults: 50 }, 'florida-dental-healthcare-npi-leads'),
  npiGuide('california-dermatology-medspa-npi-directory', 'California Dermatology & MedSpa', 'CA', { states: ['CA'], taxonomies: ['Dermatology'], enumerationType: 'NPI-2', maxResults: 50 }, 'california-medspa-dermatology-npi-leads'),
  npiGuide('new-york-mental-health-clinic-npi-directory', 'New York Mental Health', 'health', { states: ['NY'], taxonomies: ['Counselor', 'Psychiatry'], enumerationType: 'NPI-2', maxResults: 50 }, 'new-york-mental-health-clinic-npi'),
  npiGuide('us-home-health-hospice-npi-directory', 'US Home Health & Hospice', 'care', { taxonomies: ['Home Health'], enumerationType: 'NPI-2', maxResults: 50 }, 'us-home-health-hospice-npi-leads'),
  npiGuide('us-optometry-ophthalmology-npi-directory', 'US Optometry & Ophthalmology', 'CA', { taxonomies: ['Optometrist'], enumerationType: 'NPI-2', maxResults: 50 }, 'us-optometry-ophthalmology-npi-directory'),
  npiGuide('us-pharmacy-pt-chiropractic-npi-directory', 'US Pharmacy, PT & Chiropractic', 'Dental', { taxonomies: ['Pharmacy', 'Physical Therapist'], enumerationType: 'NPI-2', maxResults: 50 }, 'us-independent-pharmacy-npi-directory'),

  // === 5 NEW UK VISA SPONSORS GUIDES (6 TOTAL) ===
  ukVisaGuide('uk-visa-sponsors-manchester', 'Manchester', 'Manchester', { cities: ['Manchester'], routes: ['Skilled Worker'], ratings: ['A rating'], deduplicateByCompany: true, maxResults: 100 }, 'manchester-skilled-worker-visa-sponsors'),
  ukVisaGuide('uk-visa-sponsors-edinburgh-scotland', 'Edinburgh & Scotland', 'Edinburgh', { cities: ['Edinburgh', 'Glasgow'], routes: ['Skilled Worker'], ratings: ['A rating'], deduplicateByCompany: true, maxResults: 100 }, 'edinburgh-scotland-visa-sponsor-employers'),
  ukVisaGuide('uk-visa-sponsors-healthcare-nhs', 'Healthcare, Care & NHS', 'Care', { routes: ['Skilled Worker'], ratings: ['A rating'], deduplicateByCompany: true, maxResults: 100 }, 'uk-healthcare-nhs-visa-sponsors'),
  ukVisaGuide('uk-visa-sponsors-fintech-banking', 'Fintech & Banking', 'London', { routes: ['Skilled Worker'], ratings: ['A rating'], deduplicateByCompany: true, maxResults: 100 }, 'uk-fintech-banking-visa-sponsors'),
  ukVisaGuide('uk-visa-sponsors-birmingham-leeds-bristol', 'Birmingham, Leeds & Bristol', 'Birmingham', { cities: ['Birmingham', 'Leeds', 'Bristol'], routes: ['Skilled Worker'], ratings: ['A rating'], deduplicateByCompany: true, maxResults: 100 }, 'birmingham-leeds-skilled-worker-sponsors'),

  samGuide('sam-gov-cmmc-cybersecurity-compliance-rfps', 'CMMC & Zero Trust', 'cyber', { query: 'CMMC', activeOnly: true, includeFullDetails: true, maxResults: 25 }, 'sam-gov-cybersecurity-it-rfps'),
  formDGuide('virginia-dc-cyber-startup-funding-form-d', 'Virginia & Washington DC', 'VA', { states: ['VA', 'DC'], excludePooledInvestmentFunds: true, maxResults: 25 }, ''),
  permitGuide('socrata-soda-unified-building-permits-guide', 'Multi-City Socrata SODA', '', { cities: ['austin', 'nyc', 'chicago', 'seattle', 'san_francisco', 'los_angeles'], lookbackDays: 14, maxResults: 30 }, 'us-solar-roofing-permit-leads'),
  ukVisaGuide('uk-visa-sponsors-engineering-robotics', 'Engineering & Robotics', 'Engineering', { routes: ['Skilled Worker'], ratings: ['A rating'], deduplicateByCompany: true, maxResults: 100 }, 'uk-engineering-robotics-visa-sponsors'),

  // === 1 CLAY DATA SOURCE PILLAR GUIDE (slug preserved for GSC/Bing continuity) ===
  {
    category: 'AI Agents, MCP & Clay',
    slug: 'clay-http-api-enrichment-sec-sam-gov',
    title: 'Clay Data Source Guide: Import SEC Form D & SAM.gov (1 Request)',
    metaDesc: 'Import live SEC Form D funded startups & SAM.gov RFPs into Clay using HTTP API as Source or native Import data from Apify Actor — 1 request per batch, zero 10x duplicate runs.',
    eyebrow: 'Clay / RevOps Playbook · Source Mode (1 Request = 1 Batch)',
    h1: 'Import Live SEC Form D & SAM.gov Leads into Clay as a Bulk Source',
    lead: 'Bulk lead lists should always be imported as a Clay Source — never as a per-row Enrichment column. Use native Import data from Apify Actor (all Clay plans) or HTTP API as Source (Growth/Enterprise) so 1 request imports a full clean table with zero 10× duplicate billing.',
    datasetKey: 'sec-form-d',
    actorUrl: 'https://apify.com/open-registry-labs/sec-form-d-startup-leads',
    actorLabel: 'Start Free ($5/mo Apify Credits in Clay)',
    mcpUrl: 'https://mcp.apify.com/?tools=open-registry-labs/sec-form-d-startup-leads',
    actorSlug: 'sec-form-d-startup-leads',
    highlights: [
      'Option A (all Clay plans incl. Free/Launch): Actions → View all sources → Import data from Apify Actor (BYO Apify key).',
      'Option B (Growth/Enterprise): Actions → View all sources → Import data from an HTTP API with a saved HTTP API (Headers) account and BLANK Results path (root JSON array).',
      'Never run a static bulk query as a per-row Enrichment column or click "Save & run first 10 rows" — reserve per-row enrichment only for dynamic {{Domain}} lookups like b2b-email-domain-verifier.',
    ],
    curlBody: '{"lookbackDays":7,"excludePooledInvestmentFunds":true,"minAmountSoldUsd":500000,"maxResults":25}',
    faqs: [
      ['Should I use Clay Source or Enrichment for SEC Form D & SAM.gov?', 'Always use a Clay Source (Import data from Apify Actor or Actions → View all sources → Import data from an HTTP API) so 1 POST imports 25+ rows. Running a static query as a per-row Enrichment column fires 10× identical Actor runs and crams arrays into single cells.'],
      ['What Results path do I enter for Apify run-sync-get-dataset-items?', 'Leave Results path BLANK — Apify returns a root-level JSON array [...]. Store your Bearer token in a saved Clay HTTP API (Headers) account so collaborators cannot read it in plain text.'],
      ['When should I use a per-row Clay HTTP API enrichment column?', 'Only when passing a dynamic column token such as "inputs": ["{{Domain}}"] with maxResults: 1 (e.g., our clay-b2b-domain-verifier-per-row.json recipe at github.com/BrianLiWei/open-registry-mcp/tree/main/clay-recipes). Turn OFF Auto-update while testing 1–3 rows first.'],
    ],
  },
];

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function buildHtml(g) {
  const canonical = `https://brianliwei.github.io/guides/${g.slug}.html`;
  const fk = String(g.filterKeyword || '').replace(/'/g, "\\'");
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
        <a href="./">All ${GUIDES.length} Guides</a>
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
          <a class="btn" href="../#samples" data-track-section="guide_nav" data-track-target="download_csv">Filter Live Sample &amp; CSV</a>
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
            <h2>Live Sample Preview (Auto-Refreshed Daily)</h2>
            <p id="guide-sample-meta">Loading fresh sample rows from official public endpoints…</p>
          </div>
          <a id="guide-csv-btn" class="btn" href="../samples/${g.datasetKey}-sample.csv" download data-track-section="guide_sample" data-track-target="${g.datasetKey}_csv">Download 10-Row CSV</a>
        </div>
        <div class="table-wrap" style="margin-bottom:32px;">
          <table id="guide-sample-table">
            <thead><tr><th>Loading…</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>

        <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;margin-bottom:32px;">
          <div class="card">
            <h3 style="margin-top:0;">cURL / Clay Source (POST) Quick Start</h3>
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

        <p style="margin-top:32px;opacity:.85;"><a href="./">← All ${GUIDES.length} Guides</a> · <a href="../">Open Registry Labs Hub</a></p>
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
        const kw = '${fk}'.toLowerCase();
        const matched = kw ? ds.rows.filter((r) => JSON.stringify(r).toLowerCase().includes(kw)) : [];
        const previewRows = (matched.length >= 2 ? matched : ds.rows).slice(0, 8);
        const meta = document.getElementById('guide-sample-meta');
        if (meta) {
          meta.textContent = ds.sourceLabel + ' · Updated ' + payload.updatedDate +
            (matched.length >= 2 ? ' (' + matched.length + ' matching rows in today’s sample)' : ' (' + ds.rowCount + ' live rows available)');
        }
        const tbl = document.getElementById('guide-sample-table');
        const cols = ds.columns.slice(0, 6);
        tbl.querySelector('thead').innerHTML = '<tr>' + cols.map((c) => '<th>' + c.label + '</th>').join('') + '</tr>';
        tbl.querySelector('tbody').innerHTML = previewRows.map((r) =>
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

function buildIndexHtml() {
  const byCat = new Map();
  for (const g of GUIDES) {
    if (!byCat.has(g.category)) byCat.set(g.category, []);
    byCat.get(g.category).push(g);
  }
  const sections = [...byCat.entries()].map(([cat, list]) => `
        <div style="margin-bottom:34px;">
          <h2 style="margin:0 0 14px;font-size:1.35rem;">${escHtml(cat)} <span style="opacity:.6;font-size:0.95rem;">(${list.length})</span></h2>
          <div class="guide-grid">
            ${list.map((g) => `<a class="guide-card" href="./${g.slug}.html"><span class="guide-tag">${escHtml(g.datasetKey)}</span><h3>${escHtml(g.h1)}</h3><p>${escHtml(g.metaDesc.slice(0, 110))}</p></a>`).join('\n            ')}
          </div>
        </div>`).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>All ${GUIDES.length} Public Registry Data Guides &amp; API Recipes | Open Registry Labs</title>
  <meta name="description" content="Browse ${GUIDES.length} live-data API guides covering SAM.gov RFPs, SEC Form D startups, US building permits, CMS NPI clinics, UK visa sponsors, MCP, and Clay Data Source &amp; Enrichment." />
  <link rel="canonical" href="https://brianliwei.github.io/guides/" />
  <link rel="stylesheet" href="../styles.css" />
</head>
<body>
  <header class="nav">
    <div class="container nav-inner">
      <a class="brand" href="../"><span class="brand-dot"></span> Open Registry Labs</a>
      <nav class="nav-links">
        <a href="../#catalog">APIs &amp; MCPs</a>
        <a href="../#samples">Live Samples</a>
        <a href="../#setup">Clay / MCP Config</a>
        <a href="../#custom-feeds">Custom Feeds</a>
      </nav>
    </div>
  </header>
  <main>
    <section class="hero" style="padding-bottom:28px;">
      <div class="container">
        <span class="eyebrow">${GUIDES.length} Programmatic Data Guides · Auto-Updated Daily</span>
        <h1 style="font-size:clamp(2rem,4vw,3rem);">All Registry API &amp; Clay Data Source Guides</h1>
        <p class="hero-sub">Every guide includes live daily sample rows, a 10-row downloadable CSV, Clay Source / cURL quick starts, and MCP configs.</p>
      </div>
    </section>
    <section style="padding-top:12px;">
      <div class="container">
        ${sections}
      </div>
    </section>
  </main>
  <footer>
    <div class="container footer-grid">
      <div>© 2026–2027 Open Registry Labs · <a href="../sitemap.xml">sitemap.xml</a> · <a href="../llms.txt">llms.txt</a></div>
      <div><a href="../">← Back to Hub</a></div>
    </div>
  </footer>
  <script data-goatcounter="https://openregistrylabs.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`;
}

for (const g of GUIDES) {
  writeFileSync(join(GUIDES_DIR, `${g.slug}.html`), buildHtml(g), 'utf8');
}
writeFileSync(join(GUIDES_DIR, 'index.html'), buildIndexHtml(), 'utf8');
console.log(`[guides] generated ${GUIDES.length} guides + guides/index.html`);

const urls = [
  { loc: 'https://brianliwei.github.io/', priority: '1.0', freq: 'daily' },
  { loc: 'https://brianliwei.github.io/guides/', priority: '0.95', freq: 'daily' },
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
