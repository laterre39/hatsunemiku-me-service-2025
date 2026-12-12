const RETRY_DELAYS_MS = [600, 1500];

/**
 * 랭킹 API 조회. 첫 로딩 간헐 실패(VocaDB 지연 등)에 대비해
 * 최대 2회까지 백오프를 두고 재시도한다.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchRankingWithRetry(query = ''): Promise<any> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      const res = await fetch(`/api/vocadb-ranking${query}`);
      if (!res.ok) throw new Error(`API call failed: ${res.status}`);
      return await res.json();
    } catch (err) {
      lastError = err;
      const delay = RETRY_DELAYS_MS[attempt];
      if (delay !== undefined) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
}
