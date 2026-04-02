import { describe, expect, it, vi } from "vitest";

import {
  HolyricsClient,
  type HolyricsAction
} from "./index.js";

type FetchCall = {
  url: string;
  options: RequestInit;
};

const createFetchResponse = (payload: unknown, ok = true, status = 200) =>
  Promise.resolve({
    ok,
    status,
    json: async () => payload
  } as Response);

describe("HolyricsClient", () => {
  it("sends token auth in the query string", async () => {
    const calls: FetchCall[] = [];
    const fetchMock = vi.fn(async (url: string | URL, options?: RequestInit) => {
      calls.push({ url: String(url), options: options ?? {} });
      return createFetchResponse({ status: "ok", data: { items: [] } });
    });

    const client = new HolyricsClient({
      host: "127.0.0.1",
      port: 8091,
      token: "secret-token",
      fetch: fetchMock as typeof fetch
    });

    const result = await client.getSchedules<{ items: unknown[] }>({
      month: 4,
      year: 2026
    });

    expect(result).toEqual({ items: [] });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(
      "http://127.0.0.1:8091/api/GetSchedules?token=secret-token"
    );
    expect(calls[0]?.options.method).toBe("POST");
    expect(calls[0]?.options.body).toBe(JSON.stringify({ month: 4, year: 2026 }));
  });

  it("sends hash auth headers when configured", async () => {
    const calls: FetchCall[] = [];
    const fetchMock = vi.fn(async (url: string | URL, options?: RequestInit) => {
      calls.push({ url: String(url), options: options ?? {} });
      return createFetchResponse({ status: "ok", data: { items: [] } });
    });

    const client = new HolyricsClient({
      host: "127.0.0.1",
      port: 8091,
      token: "secret-token",
      authMode: "hash",
      fetch: fetchMock as typeof fetch
    });

    await client.request<{ items: unknown[] }, { text: string }>({
      action: "SearchLyrics",
      input: { text: "graca" }
    });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("http://127.0.0.1:8091/api/SearchLyrics");

    const headers = calls[0]?.options.headers as Record<string, string>;
    expect(headers.Auth).toBe("1");
    expect(headers.sid).toBeTypeOf("string");
    expect(headers.rid).toBeTypeOf("string");
    expect(headers.dtoken).toMatch(/^[a-f0-9]{64}$/);
  });

  it("throws a typed error for api error payloads", async () => {
    const client = new HolyricsClient({
      host: "127.0.0.1",
      port: 8091,
      token: "secret-token",
      fetch: (async () =>
        createFetchResponse({
          status: "error",
          error: "missing permission"
        })) as typeof fetch
    });

    await expect(
      client.getEvents({
        // keep empty payload behavior explicit
      })
    ).rejects.toMatchObject({
      code: "HOLYRICS_REQUEST_ERROR",
      message: "missing permission"
    });
  });

  it("throws a typed error for bad payloads", async () => {
    const client = new HolyricsClient({
      host: "127.0.0.1",
      port: 8091,
      token: "secret-token",
      fetch: (async () => createFetchResponse({ foo: "bar" })) as typeof fetch
    });

    await expect(
      client.request<unknown, Record<string, never>>({
        action: "GetEvents" satisfies HolyricsAction,
        input: {}
      })
    ).rejects.toMatchObject({
      code: "HOLYRICS_BAD_RESPONSE"
    });
  });

  it("throws a typed error for http failures", async () => {
    const client = new HolyricsClient({
      host: "127.0.0.1",
      port: 8091,
      token: "secret-token",
      fetch: (async () =>
        createFetchResponse({ message: "boom" }, false, 500)) as typeof fetch
    });

    await expect(
      client.searchLyrics({
        text: "esperanca"
      })
    ).rejects.toMatchObject({
      code: "HOLYRICS_HTTP_ERROR"
    });
  });
});
