import '../../tools/node-runtime-admission.mjs';
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";

const canvasRoot = resolve(
  import.meta.dirname,
  "../../context-canvas-project-surface/context-canvas",
);

const owners = {
  tokens: "styles/core/tokens.css",
  foundation: "styles/core/foundation.css",
  navigation: "styles/components/site-navigation.css",
  tables: "styles/components/tables.css",
  routeCards: "styles/components/route-card-grid.css",
  legacy: "expanded.css",
  about: "styles/routes/about.css",
  aboutNoscript: "styles/routes/about-noscript.css",
  shell: "canvas-shell.css",
};

async function canvasFile(path) {
  return readFile(resolve(canvasRoot, path), "utf8");
}

function stylesheetOrder(html) {
  return [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/gu)]
    .map(match => match[1]);
}

function assertOrdered(order, expected, label) {
  let prior = -1;
  for (const owner of expected) {
    const position = order.indexOf(owner);
    assert.ok(position >= 0, `${label}: expected ${owner}`);
    assert.ok(position > prior, `${label}: expected ${owner} after ${expected[expected.indexOf(owner) - 1]}`);
    prior = position;
  }
}

test("About has a complete named first-paint CSS path without the legacy sheet", async t => {
  const html = await canvasFile("index.html");
  const order = stylesheetOrder(html);

  assertOrdered(order, [
    owners.tokens,
    owners.foundation,
    owners.navigation,
    owners.tables,
    owners.routeCards,
    owners.about,
    owners.aboutNoscript,
    owners.shell,
  ], "About stylesheet order");
  assert.equal(order.includes(owners.legacy), false, "About leaves the broad legacy sheet outside first paint");

  const ordinaryOwners = order.filter(owner => owner !== owners.aboutNoscript);
  const ordinaryBytes = (await Promise.all(ordinaryOwners.map(canvasFile)))
    .reduce((total, source) => total + Buffer.byteLength(source), 0);
  // The extraction's 122,737-byte comparison predates the native Studio.
  // Keep delivery size observable while current source owns the feature set.
  t.diagnostic(`About's ordinary first-paint CSS: ${ordinaryBytes} raw bytes. Historical extraction comparison: 122,737 bytes.`);
});

test("legacy consumers load extracted owners before their remaining route terrain", async () => {
  const htmlFiles = (await readdir(canvasRoot)).filter(path => path.endsWith(".html")).sort();
  const routesWithoutLegacy = [];
  const legacyPagesWithoutTables = [];
  const routeCardConsumers = [];

  for (const path of htmlFiles) {
    const html = await canvasFile(path);
    const order = stylesheetOrder(html);
    const consumesLegacy = order.includes(owners.legacy);
    if (!consumesLegacy) {
      routesWithoutLegacy.push(path);
      continue;
    }

    assertOrdered(order, [
      owners.tokens,
      owners.foundation,
      owners.navigation,
      owners.legacy,
    ], path);

    const carriesTable = /<table\b|table-scroll|table-shell|about-table-wrap|framework-table-wrap/u.test(html);
    assert.equal(
      order.includes(owners.tables),
      carriesTable,
      `${path}: the table component follows an actual semantic-table or table-wrapper consumer`,
    );
    if (carriesTable) {
      assertOrdered(order, [owners.navigation, owners.tables, owners.legacy], path);
    } else {
      legacyPagesWithoutTables.push(path);
    }

    if (/about-route-grid/u.test(html)) routeCardConsumers.push(path);
    assert.equal(
      order.includes(owners.routeCards),
      /about-route-grid/u.test(html),
      `${path}: the route-card component follows an actual route-card consumer`,
    );
  }

  // Pin exceptions by route so additions inherit the same order and usage checks.
  assert.deepEqual(routesWithoutLegacy, ["404.html", "conditioning-field.html", "index.html"]);
  assert.deepEqual(legacyPagesWithoutTables, ["debriefs.html", "exemplar-index-landing.html"]);
  assert.deepEqual(routeCardConsumers, ["prompt-side-conditions-practice.html"]);
});

test("each extracted declaration family has one authored owner", async () => {
  const [tokens, foundation, navigation, tables, routeCards, legacy, shell] = await Promise.all([
    owners.tokens,
    owners.foundation,
    owners.navigation,
    owners.tables,
    owners.routeCards,
    owners.legacy,
    owners.shell,
  ].map(canvasFile));

  assert.match(tokens, /:root\s*\{/u);
  assert.match(foundation, /(?:^|[}\s])body,\s*html\s*\{/u);
  assert.match(foundation, /@media screen and \(max-width: 770px\)[\s\S]*?\.txt-h1,\s+h1\s*\{\s*font-size: 2\.35em;/u);
  assert.match(navigation, /(?:^|[}\s])\.nav__top--sticky\s*\{/u);
  assert.match(navigation, /(?:^|[}\s])main \[id\]\s*\{/u);
  assert.match(tables, /(?:^|[}\s])table\s*\{/u);
  assert.match(routeCards, /(?:^|[}\s])\.about-route-grid\s*\{/u);

  assert.doesNotMatch(legacy, /(?:^|[}\s]):root\s*\{/u);
  assert.doesNotMatch(legacy, /(?:^|[}\s])\.nav__top--sticky\s*\{/u);
  assert.doesNotMatch(legacy, /(?:^|[}\s])table\s*\{/u);
  assert.doesNotMatch(legacy, /(?:^|[}\s])\.about-route-grid\s*\{/u);
  assert.doesNotMatch(legacy, /(?:^|[}\s])main \[id\]\s*\{/u);
  assert.doesNotMatch(shell, /scroll-margin-block-start/u);
  assert.doesNotMatch(navigation, /\.txt-h1/u);

  assert.match(legacy, /\.bg__adjust--deep-blue > p,\s*h1/u);
});
