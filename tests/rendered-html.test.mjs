import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the bouquet gallery shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="ru">/i);
  assert.match(html, /3D-конструктор/i);
  assert.match(html, /Букет, который/i);
  assert.match(html, /Классический круглый/i);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("keeps product catalogs and runtime constraints explicit", async () => {
  const [catalog, placement, scene, app, packageJson] = await Promise.all([
    readFile(
      new URL("../app/bouquet-builder/catalog.ts", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../app/bouquet-builder/placement.ts", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../app/bouquet-builder/BouquetScene.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../app/bouquet-builder/BouquetApp.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.equal((catalog.match(/availableInSlice:/g) ?? []).length, 12);
  assert.equal((catalog.match(/previewClass:/g) ?? []).length, 6);
  assert.equal((catalog.match(/wrapping:/g) ?? []).length, 6);
  assert.match(catalog, /basePosition:/);
  assert.match(catalog, /crownPosition:/);
  assert.match(placement, /collisionRadius/);
  assert.match(placement, /profile\.spacing/);
  assert.match(scene, /function WrappingPaper/);
  assert.match(scene, /flatShading/);
  assert.match(scene, /instancedMesh/);
  assert.match(scene, /frameloop="demand"/);
  assert.match(scene, /webglcontextlost/);
  assert.match(app, /total < 60/);
  assert.match(app, /navigator\.clipboard/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
