// Workers Static Assets ignore Range and always return the full file.
// Safari needs 206 responses to seek and loop the homepage and Buford clips.
const MEDIA_FILE = /\.(mp4|webm|mov|m4a)$/i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!MEDIA_FILE.test(url.pathname)) {
      return env.ASSETS.fetch(request);
    }
    return serveMedia(request, env);
  },
};

async function serveMedia(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return env.ASSETS.fetch(request);
  }

  // Fetch the whole file. Forwarding the browser request would keep Range
  // and If-None-Match, and a 304 has no body to slice.
  const asset = await env.ASSETS.fetch(new Request(request.url, { method: "GET" }));
  if (!asset.ok) return asset;

  const body = await asset.arrayBuffer();
  const size = body.byteLength;
  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");

  const rangeHeader = request.headers.get("Range");
  // No Range, or a multi-range request: return the full file. RFC 9110 lets a
  // server ignore Range, and browsers that play these clips send one range.
  if (!rangeHeader || rangeHeader.includes(",")) {
    headers.set("Content-Length", String(size));
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers });
  }

  const range = parseRange(rangeHeader, size);
  if (!range) {
    return new Response(null, {
      status: 416,
      headers: {
        "Accept-Ranges": "bytes",
        "Content-Range": `bytes */${size}`,
      },
    });
  }

  headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
  headers.set("Content-Length", String(range.end - range.start + 1));
  const slice = body.slice(range.start, range.end + 1);
  return new Response(request.method === "HEAD" ? null : slice, { status: 206, headers });
}

// Supports bytes=start-end, bytes=start-, and bytes=-suffix.
// Returns null when the range cannot be served.
function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || size === 0) return null;

  const startText = match[1];
  const endText = match[2];
  if (startText === "" && endText === "") return null;

  let start;
  let end;
  if (startText === "") {
    const suffix = Number(endText);
    if (!Number.isInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(startText);
    end = endText === "" ? size - 1 : Number(endText);
    if (!Number.isInteger(start) || !Number.isInteger(end)) return null;
    if (end >= size) end = size - 1;
  }

  if (start >= size || start > end) return null;
  return { start, end };
}
