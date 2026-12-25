export type RadioBroadcast = {
  id: string;
  title: string;
  start: number;
};

export type RadioArchive = {
  live: RadioBroadcast | null;
  replays: RadioBroadcast[];
};

export const RADIO_ARCHIVE_URL = "https://gvprecords.com.ar/api/radio";

function parseBroadcast(value: unknown): RadioBroadcast | null {
  if (!value || typeof value !== "object") return null;

  const { id, title, start } = value as Record<string, unknown>;
  if (typeof id !== "string" || !/^[A-Za-z0-9]+$/.test(id)) return null;
  if (typeof title !== "string" || !title.trim()) return null;
  if (typeof start !== "number" || !Number.isFinite(start)) return null;

  return { id, title: title.trim(), start };
}

export function parseRadioArchive(payload: unknown): RadioArchive {
  if (!payload || typeof payload !== "object") return { live: null, replays: [] };

  const { live, replays } = payload as Record<string, unknown>;
  return {
    live: parseBroadcast(live),
    replays: Array.isArray(replays)
      ? replays.map(parseBroadcast).filter((replay): replay is RadioBroadcast => replay !== null)
      : [],
  };
}

export async function fetchRadioArchive(fetchImpl: typeof fetch = fetch): Promise<RadioArchive> {
  const response = await fetchImpl(RADIO_ARCHIVE_URL, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`Radio archive request failed: ${response.status}`);
  }
  return parseRadioArchive(await response.json());
}
