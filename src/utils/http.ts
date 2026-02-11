const DEFAULT_TIMEOUT_MS = 20000;
const DEFAULT_USER_AGENT =
    'company-risk-intelligence-report/0.1 (+https://apify.com)';

export interface FetchOptions {
    headers?: Record<string, string>;
    timeoutMs?: number;
    retries?: number;
}

export async function fetchText(url: string, options: FetchOptions = {}): Promise<string> {
    const response = await fetchWithRetry(url, options);
    return response.text();
}

export async function fetchJson<T>(url: string, options: FetchOptions = {}): Promise<T> {
    const response = await fetchWithRetry(url, options);
    return (await response.json()) as T;
}

async function fetchWithRetry(url: string, options: FetchOptions): Promise<Response> {
    const { headers = {}, timeoutMs = DEFAULT_TIMEOUT_MS, retries = 2 } = options;
    const mergedHeaders = {
        'User-Agent': DEFAULT_USER_AGENT,
        Accept: '*/*',
        ...headers,
    };

    for (let attempt = 0; attempt <= retries; attempt += 1) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const response = await fetch(url, {
                headers: mergedHeaders,
                signal: controller.signal,
            });
            if (!response.ok) {
                const body = await response.text();
                throw new Error(`HTTP ${response.status} ${response.statusText}: ${body.slice(0, 200)}`);
            }
            return response;
        } catch (error) {
            if (attempt === retries) throw error;
            console.warn(`Fetch failed (${attempt + 1}/${retries + 1}) for ${url}`, error);
            await new Promise((resolve) => {
                setTimeout(resolve, 500 * (attempt + 1));
            });
        } finally {
            clearTimeout(timeout);
        }
    }

    throw new Error(`Failed to fetch ${url}`);
}
