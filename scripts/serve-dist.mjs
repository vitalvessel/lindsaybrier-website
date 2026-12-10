// Serves dist/ with the headers from vercel.json and clean URLs, so the CSP and themes can be checked locally.
// `astro preview` ignores vercel.json. Local use only: run `npm run serve:dist` after `npm run build`.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { DIST, ROOT } from "./paths.mjs";

const PORT = Number(process.env.PORT || 4322);
const vercel = JSON.parse(await readFile(join(ROOT, "vercel.json"), "utf8"));
const headers = Object.fromEntries(vercel.headers.flatMap((rule) => rule.headers).map((h) => [h.key, h.value]));
const TYPES = {
	".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
	".xml": "application/xml", ".txt": "text/plain", ".svg": "image/svg+xml", ".ico": "image/x-icon",
	".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2",
};

async function resolve(pathname) {
	const clean = normalize(decodeURIComponent(pathname)).replace(/^[\\/]+/, "").replace(/[\\/]+$/, "");
	for (const candidate of clean ? [clean, `${clean}.html`] : ["index.html"]) {
		const file = join(DIST, candidate);
		if (!file.startsWith(DIST + sep)) return null;
		try {
			if ((await stat(file)).isFile()) return file;
		} catch {
			// try the next candidate
		}
	}
	return null;
}

createServer(async (request, response) => {
	const file = await resolve(new URL(request.url, "http://localhost").pathname);
	const fallback = join(DIST, "404.html");
	const body = await readFile(file ?? fallback).catch(() => Buffer.from("Not found"));
	response.writeHead(file ? 200 : 404, { ...headers, "Content-Type": TYPES[extname(file ?? fallback)] ?? "application/octet-stream" });
	response.end(body);
}).listen(PORT, () => console.log(`dist/ with vercel.json headers: http://localhost:${PORT}`));
