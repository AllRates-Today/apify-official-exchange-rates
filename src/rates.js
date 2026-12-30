const HOST = 'https://allratestoday.com';

/** Build the request for one source. A key switches to the keyed endpoint, which covers every source. */
export function buildRequest(bank, { source, target, apiKey } = {}) {
    const code = encodeURIComponent(String(bank).trim().toLowerCase());
    const path = apiKey ? `/api/v1/central-bank/${code}/latest` : `/api/open/central-bank/${code}`;
    const url = new URL(path, HOST);
    if (source && target) {
        url.searchParams.set('source', source.trim().toUpperCase());
        url.searchParams.set('target', target.trim().toUpperCase());
    }
    return { url: url.toString(), headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {} };
}

/** Turn a full table or a single-pair response into flat rows. */
export function toRows(json) {
    const shared = { bank: json.bank, rateDate: json.rate_date };
    if (Array.isArray(json.rates)) {
        return json.rates.map((r) => ({
            ...shared, source: r.base, target: r.quote, rate: r.value, rateType: r.type, derived: false,
        }));
    }
    return [{
        ...shared, source: json.source, target: json.target, rate: json.rate,
        rateType: json.rate_type, derived: Boolean(json.derived),
    }];
}

export async function fetchRates(bank, options = {}, fetchImpl = fetch) {
    const { url, headers } = buildRequest(bank, options);
    const get = () => fetchImpl(url, { headers, signal: AbortSignal.timeout(20000) });
    let res = await get();
    if (res.status === 429) {
        await new Promise((resolve) => { setTimeout(resolve, options.retryMs ?? 5000); });
        res = await get();
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${bank}: HTTP ${res.status} ${json.error ?? ''}`.trim());
    return toRows(json);
}
