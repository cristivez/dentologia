#!/usr/bin/env node
/**
 * IndexNow ping — runs automatically after every `npm run deploy` (npm's
 * `postdeploy` hook). It reads the LIVE sitemap and submits every URL to
 * IndexNow, which shares it with Bing, Yandex, Seznam and Naver. Bing feeds
 * ChatGPT search and Copilot, so this is how a price change reaches them in
 * days instead of whenever Bing next recrawls on its own.
 *
 * The key is the file public/<KEY>.txt; IndexNow fetches it to prove we own
 * the host. The deploy has already happened when this runs, so a failure here
 * warns and exits 0 rather than reporting a failed deploy.
 *
 * Skip with SKIP_INDEXNOW=1.
 */
const HOST = "dentologia.ro";
const KEY = "298296e3d7b5821f533c8c972b6e3ba3";

if (process.env.SKIP_INDEXNOW === "1") {
  console.log("⚠ IndexNow ping skipped (SKIP_INDEXNOW=1).");
  process.exit(0);
}

try {
  const sitemap = await fetch(`https://${HOST}/sitemap.xml`, {
    signal: AbortSignal.timeout(15_000),
  }).then((r) => {
    if (!r.ok) throw new Error(`sitemap.xml returned ${r.status}`);
    return r.text();
  });
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1],
  );
  if (urlList.length === 0) throw new Error("sitemap.xml lists no URLs");

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `https://${HOST}/${KEY}.txt`,
      urlList,
    }),
  });
  // 200 = accepted, 202 = accepted, key validation pending.
  if (res.status === 200 || res.status === 202) {
    console.log(`✓ IndexNow accepted ${urlList.length} URLs (${res.status}).`);
  } else {
    console.warn(
      `⚠ IndexNow answered ${res.status}: ${await res.text()} — deploy is live; ping not accepted.`,
    );
  }
} catch (error) {
  console.warn(`⚠ IndexNow ping failed: ${error.message} — deploy is live.`);
}
