#!/usr/bin/env node
/**
 * Daily zero-cost free sample refresher for https://brianliwei.github.io/
 * Pulls up to 50 fresh real rows per dataset directly from the 5 official public government APIs
 * (zero API keys, zero Apify credits) into samples/latest.json for instant live filtering,
 * while keeping static downloadable teaser CSVs capped at 10 rows to drive Apify conversion.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAMPLES_DIR = join(ROOT, 'samples');
mkdirSync(SAMPLES_DIR, { recursive: true });

const UA = 'OpenRegistryLabs/1.0 (wei.brian.li@gmail.com)';
const SEC_UA = 'SECFormDStartupLeads/1.0 (support@secformdleads.dev)';
const MAX_JSON_ROWS = 50;
const MAX_CSV_ROWS = 10;

function csvEscape(val) {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(columns, rows) {
  const header = columns.map((c) => csvEscape(c.key)).join(',');
  const body = rows.map((r) => columns.map((c) => csvEscape(r[c.key])).join(','));
  return [header, ...body].join('\n') + '\n';
}

async function fetchJson(url, opts = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 18000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        Accept: 'application/json',
        ...(opts.headers ?? {}),
      },
      method: opts.method ?? 'GET',
      body: opts.body,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSamGov() {
  const url = 'https://sam.gov/api/prod/sgs/v1/search/?random=1&index=opp&page=0&sort=-modifiedDate&size=50&mode=search&responseType=json&is_active=true';
  const data = await fetchJson(url, { headers: { Accept: 'application/hal+json, application/json' } });
  const list = data?._embedded?.results ?? [];
  const rows = list.slice(0, MAX_JSON_ROWS).map((r) => {
    const hier = Array.isArray(r.organizationHierarchy) ? r.organizationHierarchy : [];
    return {
      solicitationNumber: r.solicitationNumber ?? r._id ?? '',
      title: String(r.title ?? '').slice(0, 110),
      noticeType: r.type?.value ?? r.type ?? '',
      agency: hier[0]?.name ?? r.department?.name ?? '',
      responseDeadline: r.responseDate ? String(r.responseDate).slice(0, 10) : '',
      modifiedDate: r.modifiedDate ? String(r.modifiedDate).slice(0, 10) : '',
      samUrl: r._id ? `https://sam.gov/opp/${r._id}/view` : '',
    };
  });
  return {
    key: 'sam-gov',
    title: 'SAM.gov Federal Contracts & RFPs',
    sourceLabel: 'Official SAM.gov Active Opportunities (Top 50 Live)',
    actorUrl: 'https://apify.com/open-registry-labs/us-sam-gov-contracts',
    freeAllowance: '~2,000 enriched RFPs/mo free',
    csvFile: 'samples/sam-gov-sample.csv',
    columns: [
      { key: 'solicitationNumber', label: 'Solicitation #' },
      { key: 'title', label: 'Opportunity Title' },
      { key: 'noticeType', label: 'Type' },
      { key: 'agency', label: 'Agency' },
      { key: 'responseDeadline', label: 'Deadline' },
      { key: 'modifiedDate', label: 'Updated' },
      { key: 'samUrl', label: 'SAM.gov URL' },
    ],
    rows,
  };
}

async function fetchSecFormD() {
  const end = new Date();
  const start = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const fmt = (d) => d.toISOString().slice(0, 10);
  const url = `https://efts.sec.gov/LATEST/search-index?forms=D&dateRange=custom&startdt=${fmt(start)}&enddt=${fmt(end)}&from=0&size=100`;
  const data = await fetchJson(url, { headers: { 'User-Agent': SEC_UA } });
  const hits = data?.hits?.hits ?? [];
  const rows = [];
  const seen = new Set();
  for (const h of hits) {
    const src = h._source ?? {};
    const name = Array.isArray(src.display_names) ? String(src.display_names[0] ?? '').replace(/\s*\(CIK.*\)$/i, '').trim() : '';
    if (!name || /\b(fund|funds|partners|lp|llp|spv|capital|ventures|holdings|trust|series)\b/i.test(name)) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const cik = Array.isArray(src.ciks) ? String(src.ciks[0] ?? '') : '';
    const loc = Array.isArray(src.biz_locations) ? String(src.biz_locations[0] ?? '') : '';
    const state = Array.isArray(src.biz_states) ? String(src.biz_states[0] ?? '') : '';
    const adsh = src.adsh ?? '';
    rows.push({
      companyName: name,
      filingDate: src.file_date ?? '',
      formType: src.form ?? 'D',
      location: loc,
      state,
      cik,
      edgarUrl: cik && adsh ? `https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${adsh.replace(/-/g, '')}/${adsh}-index.htm` : '',
    });
    if (rows.length >= MAX_JSON_ROWS) break;
  }
  return {
    key: 'sec-form-d',
    title: 'SEC Form D Startup Funding Leads',
    sourceLabel: 'Official SEC EDGAR Form D Filings (Fund/SPV Filtered)',
    actorUrl: 'https://apify.com/open-registry-labs/sec-form-d-startup-leads',
    freeAllowance: '~1,666 startup leads/mo free',
    csvFile: 'samples/sec-form-d-sample.csv',
    columns: [
      { key: 'companyName', label: 'Startup / Issuer' },
      { key: 'filingDate', label: 'Filed Date' },
      { key: 'formType', label: 'Form' },
      { key: 'location', label: 'Location' },
      { key: 'state', label: 'State' },
      { key: 'cik', label: 'CIK' },
      { key: 'edgarUrl', label: 'SEC EDGAR Filing' },
    ],
    rows,
  };
}

async function fetchUsPermits() {
  const [seattle, chicago, austin] = await Promise.allSettled([
    fetchJson('https://data.seattle.gov/resource/76t5-zqzr.json?$order=issueddate%20DESC&$where=issueddate%20IS%20NOT%20NULL&$limit=18'),
    fetchJson('https://data.cityofchicago.org/resource/ydr8-5enu.json?$order=issue_date%20DESC&$where=issue_date%20IS%20NOT%20NULL&$limit=18'),
    fetchJson('https://data.austintexas.gov/resource/3syk-w9eu.json?$order=issue_date%20DESC&$where=issue_date%20IS%20NOT%20NULL&$limit=18', { timeoutMs: 12000 }),
  ]);
  const buckets = [];
  if (seattle.status === 'fulfilled' && Array.isArray(seattle.value)) {
    buckets.push(seattle.value.map((r) => ({
      city: 'Seattle, WA',
      permitNumber: r.permitnum ?? '',
      issueDate: String(r.issueddate ?? '').slice(0, 10),
      permitType: r.permittypedesc ?? r.permitclass ?? '',
      estimatedCostUsd: r.estprojectcost ? Number(r.estprojectcost) : '',
      address: r.originaladdress1 ?? '',
      description: String(r.description ?? '').slice(0, 100),
    })));
  }
  if (chicago.status === 'fulfilled' && Array.isArray(chicago.value)) {
    buckets.push(chicago.value.map((r) => ({
      city: 'Chicago, IL',
      permitNumber: r.permit_ ?? '',
      issueDate: String(r.issue_date ?? '').slice(0, 10),
      permitType: r.permit_type ?? '',
      estimatedCostUsd: r.reported_cost ? Number(r.reported_cost) : '',
      address: [r.street_number, r.street_direction, r.street_name].filter(Boolean).join(' '),
      description: String(r.work_description ?? '').slice(0, 100),
    })));
  }
  if (austin.status === 'fulfilled' && Array.isArray(austin.value)) {
    buckets.push(austin.value.map((r) => ({
      city: 'Austin, TX',
      permitNumber: r.permit_number ?? '',
      issueDate: String(r.issue_date ?? '').slice(0, 10),
      permitType: r.permit_type_desc ?? r.work_class ?? '',
      estimatedCostUsd: r.total_job_valuation ? Number(r.total_job_valuation) : '',
      address: r.original_address1 ?? '',
      description: String(r.description ?? '').slice(0, 100),
    })));
  }
  // Round-robin interleave so every city appears evenly in top 10 CSV & 50 JSON
  const rows = [];
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));
  for (let i = 0; i < maxLen && rows.length < MAX_JSON_ROWS; i++) {
    for (const b of buckets) {
      if (i < b.length && rows.length < MAX_JSON_ROWS) rows.push(b[i]);
    }
  }
  return {
    key: 'us-permits',
    title: 'US Building, Solar & Construction Permits',
    sourceLabel: 'Official Municipal Socrata SODA Feeds (Seattle · Chicago · Austin)',
    actorUrl: 'https://apify.com/open-registry-labs/us-building-solar-permits',
    freeAllowance: '~2,500 normalized permits/mo free',
    csvFile: 'samples/us-permits-sample.csv',
    columns: [
      { key: 'city', label: 'Metro' },
      { key: 'permitNumber', label: 'Permit #' },
      { key: 'issueDate', label: 'Issued' },
      { key: 'permitType', label: 'Type' },
      { key: 'estimatedCostUsd', label: 'Valuation ($)' },
      { key: 'address', label: 'Address' },
      { key: 'description', label: 'Scope' },
    ],
    rows,
  };
}

async function fetchUsNpi() {
  const url = 'https://npiregistry.cms.hhs.gov/api/?version=2.1&state=CA&taxonomy_description=Dentist&enumeration_type=NPI-2&limit=50';
  const data = await fetchJson(url);
  const list = data?.results ?? [];
  const rows = list.slice(0, MAX_JSON_ROWS).map((r) => {
    const loc = (r.addresses ?? []).find((a) => a.address_purpose === 'LOCATION') ?? r.addresses?.[0] ?? {};
    const tax = (r.taxonomies ?? []).find((t) => t.primary) ?? r.taxonomies?.[0] ?? {};
    const auth = [r.basic?.authorized_official_first_name, r.basic?.authorized_official_last_name].filter(Boolean).join(' ');
    return {
      npi: r.number ?? '',
      organizationName: r.basic?.organization_name ?? '',
      specialty: tax.desc ?? '',
      city: loc.city ?? '',
      state: loc.state ?? '',
      phone: loc.telephone_number ?? '',
      authorizedOfficial: auth,
    };
  });
  return {
    key: 'us-npi',
    title: 'US Healthcare NPI Registry Leads',
    sourceLabel: 'Official CMS NPPES v2.1 API (California Dental Clinics)',
    actorUrl: 'https://apify.com/open-registry-labs/us-healthcare-npi-leads',
    freeAllowance: '~2,500 provider leads/mo free',
    csvFile: 'samples/us-npi-sample.csv',
    columns: [
      { key: 'npi', label: 'NPI' },
      { key: 'organizationName', label: 'Clinic / Organization' },
      { key: 'specialty', label: 'Specialty' },
      { key: 'city', label: 'City' },
      { key: 'state', label: 'State' },
      { key: 'phone', label: 'Phone' },
      { key: 'authorizedOfficial', label: 'Authorized Official' },
    ],
    rows,
  };
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

async function fetchUkVisa() {
  const pageRes = await fetch('https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers', {
    headers: { 'User-Agent': UA },
  });
  const html = await pageRes.text();
  const match = html.match(/https:\/\/assets\.publishing\.service\.gov\.uk\/media\/[^\s"'<>]+\.csv/i);
  if (!match) throw new Error('Could not discover GOV.UK CSV link');
  const csvUrl = match[0];
  const dateMatch = csvUrl.match(/(\d{4}-\d{2}-\d{2})/);
  const registerDate = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);

  const csvRes = await fetch(csvUrl, { headers: { 'User-Agent': UA } });
  if (!csvRes.ok) throw new Error(`GOV.UK CSV HTTP ${csvRes.status}`);
  const reader = csvRes.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const rows = [];
  const seen = new Set();
  let headerSkipped = false;

  while (rows.length < MAX_JSON_ROWS) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split(/\r?\n/);
    buf = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      if (!headerSkipped) {
        headerSkipped = true;
        continue;
      }
      const cols = parseCsvLine(line);
      const [org, city, county, rating, route] = cols;
      if (!org || !city) continue;
      if (!rating || !rating.toLowerCase().includes('a rating')) continue;
      if (!route || !route.toLowerCase().includes('skilled worker')) continue;
      const key = `${org.toLowerCase()}|${city.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({
        organisationName: org,
        townCity: city,
        county: county || '',
        rating: rating || '',
        route: route || '',
        registerDate,
      });
      if (rows.length >= MAX_JSON_ROWS) break;
    }
  }
  try { await reader.cancel(); } catch { /* ignore */ }

  return {
    key: 'uk-visa',
    title: 'UK Visa Sponsor Register (All UK A-Rated Skilled Worker)',
    sourceLabel: `Official UK Home Office Daily CSV (${registerDate})`,
    actorUrl: 'https://apify.com/open-registry-labs/uk-visa-sponsor-leads',
    freeAllowance: '~5,000 deduplicated sponsors/mo free',
    csvFile: 'samples/uk-visa-sample.csv',
    columns: [
      { key: 'organisationName', label: 'Organisation' },
      { key: 'townCity', label: 'City' },
      { key: 'county', label: 'County' },
      { key: 'rating', label: 'Licence Rating' },
      { key: 'route', label: 'Visa Route' },
      { key: 'registerDate', label: 'Register Date' },
    ],
    rows,
  };
}

async function main() {
  const fetchers = [fetchSamGov, fetchSecFormD, fetchUsPermits, fetchUsNpi, fetchUkVisa];
  const datasets = [];
  for (const fn of fetchers) {
    const ds = await fn();
    if (!ds.rows || ds.rows.length === 0) {
      throw new Error(`Zero sample rows returned for ${ds.key}`);
    }
    // Keep static downloadable teaser CSV capped at 10 rows to drive Apify conversion
    const csvContent = toCsv(ds.columns, ds.rows.slice(0, MAX_CSV_ROWS));
    writeFileSync(join(ROOT, ds.csvFile), csvContent, 'utf8');
    datasets.push({
      ...ds,
      rowCount: ds.rows.length,
      csvTeaserCount: Math.min(MAX_CSV_ROWS, ds.rows.length),
    });
    console.log(`[ok] ${ds.key}: ${ds.rows.length} json rows (${Math.min(MAX_CSV_ROWS, ds.rows.length)} csv teaser) -> ${ds.csvFile}`);
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    updatedDate: new Date().toISOString().slice(0, 10),
    totalDatasets: datasets.length,
    totalPreviewRows: datasets.reduce((s, d) => s + d.rowCount, 0),
    datasets,
  };
  writeFileSync(join(SAMPLES_DIR, 'latest.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`[done] wrote samples/latest.json (${datasets.length} datasets, ${payload.totalPreviewRows} total live rows)`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
