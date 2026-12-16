import '../../tools/node-runtime-admission.mjs';
import assert from "node:assert/strict";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rename,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, win32 } from "node:path";
import test from "node:test";

import {
  PUBLIC_ASSET_NAMESPACE,
  PUBLIC_AUTHOR_PROFILE_KEY,
  PUBLIC_EXTERNAL_NAMESPACE,
  PUBLIC_IFRAME_NAMESPACE,
  PUBLIC_PAGE_NAMESPACE,
  PUBLIC_REFERENCE_NAMESPACE,
  PUBLIC_REFERENCE_SOURCE,
  PUBLIC_SCHEMA_NAMESPACE,
  PUBLIC_SKILL_NAMESPACE,
  inspectPublicReferenceSource,
  inspectSharedFooterScript,
  materializeSharedFooterScript,
  inspectPublicReferenceHtml,
  materializePublicReferenceHtml,
  isPublicReferencePathWithin,
  materializePublicReferences,
  resolvePublicReferenceDestinations,
} from "../../tools/materialize-public-references.mjs";
import {
  DEFAULT_REGISTRY_REFERENCE_BINDING_PATH,
  loadRegistryReferenceBinding,
} from "../../tools/registry-reference-contract.mjs";
import {
  DEFAULT_PUBLIC_ROUTE_REFERENCE_BINDING_PATH,
  loadPublicRouteReferenceBinding,
} from "../../tools/public-route-reference-contract.mjs";
import {
  loadExternalReferenceBinding,
  parseExternalReferenceBinding,
} from "../../tools/external-reference-contract.mjs";

const PRIMARY_KEY = "PUBLIC_URL_REGISTRY_EXAMPLE_READING";
const SECONDARY_KEY = "PUBLIC_URL_REGISTRY_SECOND_READING";
const IFRAME_KEY = "PUBLIC_URL_IFRAME_CORE_HEART_CHART";
const IFRAME_ROUTE = "https://iframes.vik.guru/v1/core/heart-chart/";
const CONDITIONING_IFRAME_KEY = "PUBLIC_URL_IFRAME_CORE_CONDITIONING_FIELD";
const CONDITIONING_IFRAME_ROUTE =
  "https://iframes.vik.guru/v1/core/conditioning-field/";
const PROFILE_ROUTE = "https://profiles.example/practitioner";
const APP_NOTION_HOST = ["app", "notion", "com"].join(".");
const WORKSPACE_NOTION_HOST = ["workspace", "notion", "so"].join(".");
const SITE_NOTION_HOST = ["registry-example", "notion", "site"].join(".");

async function fixture(t, html) {
  const root = await mkdtemp(join(tmpdir(), "public-reference-materializer-"));
  const sourceRoot = join(root, "source");
  const htmlRoot = join(sourceRoot, "context-canvas");
  const outputRoot = join(root, "generated", "context-canvas-project-surface");
  const configPath = join(root, ".env.public");
  await mkdir(htmlRoot, { recursive: true });
  await writeFile(join(htmlRoot, "index.html"), html, "utf8");
  t.after(() => rm(root, { recursive: true, force: true }));
  return {
    root,
    sourceRoot,
    htmlRoot,
    outputRoot,
    outputBoundaryRoot: root,
    configPath,
  };
}

function pageWithTwin(key = PRIMARY_KEY) {
  return `<!doctype html>
<html>
  <body><a href="{{${key}}}">Read the public orientation</a></body>
  <script type="application/ld+json">{"citation":"{{${key}}}"}</script>
</html>\n`;
}

function pageWithIframeTwins(key = IFRAME_KEY) {
  const local = "prototypes/core-architectures/chimeric-pack-v0.1/heart-chart.html";
  return `<!doctype html>
<html>
  <body>
    <iframe src="${local}" data-public-src="{{${key}}}" title="HEART Chart" loading="lazy" sandbox="allow-scripts" allow="clipboard-write" referrerpolicy="no-referrer"></iframe>
    <a href="${local}" data-public-href="{{${key}}}">Open HEART Chart</a>
  </body>
</html>\n`;
}

function professionalProfileScript(key = PUBLIC_AUTHOR_PROFILE_KEY) {
  return `(function () {
  "use strict";
  var professionalProfileRoute = "{{${key}}}";
  if (professionalProfileRoute.indexOf("{{PUBLIC_URL_") === -1) {
    var professionalProfileLink = element("a", "", "Professional profile");
    professionalProfileLink.href = professionalProfileRoute;
    professionalProfileLink.setAttribute("aria-label", "View the author's professional profile");
    network.appendChild(professionalProfileLink);
  } else {
    network.appendChild(
      element(
        "span",
        "super-footer__reserved",
        "Professional profile available in the public build",
      ),
    );
  }
}());\n`;
}

async function addProfessionalProfileScript(paths, source = professionalProfileScript()) {
  const path = join(paths.htmlRoot, "canvas-shell.js");
  await writeFile(path, source, "utf8");
  return { path, source };
}

async function iframeRouteManifest(paths, {
  publicAlias = "/v1/core/heart-chart/",
  sourceFile = "heart-chart.html",
  kind = "prototype",
  sourceRoot,
  sandboxTokens = ["allow-scripts"],
  permissionsPolicy = ["clipboard-write"],
} = {}) {
  const manifestPath = join(paths.root, "public-iframe-route-manifest-v1.json");
  await writeFile(
    manifestPath,
    `${JSON.stringify({
      host: "iframes.vik.guru",
      carrier_contract: {
        sandbox_posture: "exact_per_route_allowlist",
        permissions_policy_posture: "exact_per_route_allowlist",
      },
      routes: [{
        kind,
        ...(sourceRoot === undefined ? {} : { source_root: sourceRoot }),
        source_file: sourceFile,
        public_alias: publicAlias,
        carrier_policy: {
          sandbox_tokens: sandboxTokens,
          permissions_policy: permissionsPolicy,
        },
      }],
    })}\n`,
    "utf8",
  );
  return manifestPath;
}

function jsonLdBodies(html) {
  const bodies = [];
  for (const match of html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)) {
    const script = match[0];
    const openEnd = script.indexOf(">");
    const closeStart = script.toLowerCase().lastIndexOf("</script>");
    if (!/\btype\s*=\s*(["'])application\/ld\+json\1/i.test(script.slice(0, openEnd + 1))) {
      continue;
    }
    bodies.push(script.slice(openEnd + 1, closeStart));
  }
  return bodies;
}

function htmlAttribute(tag, name) {
  const match = tag.match(
    new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"),
  );
  return match?.[1] ?? match?.[2] ?? null;
}

async function assertContractFailure(promise, code, hiddenValue) {
  await assert.rejects(promise, (error) => {
    assert.equal(error.code, code);
    if (hiddenValue !== undefined) {
      assert.equal(error.message.includes(hiddenValue), false);
    }
    return true;
  });
}

async function symlinkOrSkip(t, target, path, type) {
  try {
    await symlink(target, path, type);
    return true;
  } catch (error) {
    if (error?.code === "EPERM" || error?.code === "EACCES") {
      t.skip("symbolic-link creation is unavailable on this platform");
      return false;
    }
    throw error;
  }
}

test("accepts Registry routes only through the immutable validated authority", async () => {
  await assertContractFailure(
    resolvePublicReferenceDestinations([PRIMARY_KEY], {
      configurationSource: "",
      environment: {},
      registryDestinations: new Map([
        [PRIMARY_KEY, "https://kindlight.systems/unreviewed"],
      ]),
    }),
    "PUBLIC_REFERENCE_REGISTRY_BINDING",
  );
});

test("materializes one resolved value into HTML and JSON-LD without changing source", async (t) => {
  const source = pageWithTwin();
  const paths = await fixture(t, source);
  const asset = Buffer.from([0, 1, 2, 3, 255]);
  await writeFile(join(paths.sourceRoot, "asset.bin"), asset);
  await writeFile(
    paths.configPath,
    `${PRIMARY_KEY}=https://registry.example/from-file\n`,
    "utf8",
  );

  const approved = "https://registry.example/read?view=full&mode=calm#orientation";
  const result = await materializePublicReferences({
    ...paths,
    environment: { [PRIMARY_KEY]: approved },
  });

  assert.equal(result.keyCount, 1);
  assert.equal(result.occurrenceCount, 2);
  assert.equal(result.anchorCount, 1);
  assert.equal(result.jsonLdCount, 1);
  assert.deepEqual(result.keys, [PRIMARY_KEY]);
  assert.equal(await readFile(join(paths.htmlRoot, "index.html"), "utf8"), source);

  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );
  assert.match(
    generated,
    /href="https:\/\/registry\.example\/read\?view=full&amp;mode=calm#orientation"/,
  );
  const [jsonLd] = jsonLdBodies(generated).map((body) => JSON.parse(body));
  assert.equal(jsonLd.citation, approved);
  assert.deepEqual(await readFile(join(paths.outputRoot, "asset.bin")), asset);
});

test("materializes the exact shared professional-profile carrier without changing authored JavaScript", async (t) => {
  const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
  const authored = await addProfessionalProfileScript(paths);

  const result = await materializePublicReferences({
    ...paths,
    environment: { [PUBLIC_AUTHOR_PROFILE_KEY]: PROFILE_ROUTE },
  });

  assert.equal(result.keyCount, 1);
  assert.equal(result.occurrenceCount, 1);
  assert.equal(result.anchorCount, 1);
  assert.equal(result.affectedHtmlFileCount, 0);
  assert.equal(result.affectedScriptFileCount, 1);
  assert.equal(result.affectedSourceFileCount, 1);
  assert.deepEqual(result.keys, [PUBLIC_AUTHOR_PROFILE_KEY]);
  assert.equal(await readFile(authored.path, "utf8"), authored.source);

  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "canvas-shell.js"),
    "utf8",
  );
  assert.match(
    generated,
    /var professionalProfileRoute\s*=\s*"https:\/\/profiles\.example\/practitioner";/,
  );
  assert.match(
    generated,
    /professionalProfileLink\.href\s*=\s*professionalProfileRoute/,
  );
  assert.equal(generated.includes("{{PUBLIC_URL_AUTHOR"), false);
});

test("preserves replacement-significant characters in a professional-profile destination", async (t) => {
  const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
  await addProfessionalProfileScript(paths);
  const configured = "https://profiles.example/practitioner/$&?context=$'";
  const expected = new URL(configured).href;

  await materializePublicReferences({
    ...paths,
    environment: { [PUBLIC_AUTHOR_PROFILE_KEY]: configured },
  });

  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "canvas-shell.js"),
    "utf8",
  );
  const assignment = generated.match(
    /var professionalProfileRoute = ("(?:[^"\\]|\\.)*");/u,
  );
  assert.ok(assignment);
  assert.equal(JSON.parse(assignment[1]), expected);
});

function footerHref(script, link) {
  const match = script.match(new RegExp(link + '\\.href\\s*=\\s*("(?:\\\\.|[^"\\\\])*")', 'u'));
  assert.ok(match, link + ' has a literal destination');
  return JSON.parse(match[1]);
}

test("the shared shell accepts the two bound native footer hrefs and escapes their JavaScript values", async () => {
  const source = await readFile(join(PUBLIC_REFERENCE_SOURCE, "context-canvas/canvas-shell.js"), "utf8");
  const registryKey = "PUBLIC_URL_REGISTRY_ENTERPRISE_HUMAN_AI_PRACTITIONER_REGISTRY";
  const repositoryKey = "PUBLIC_URL_EXTERNAL_GITHUB_HUMAN_AI_SYSTEMS_EXEMPLARS";
  const destinations = new Map([[PUBLIC_AUTHOR_PROFILE_KEY, PROFILE_ROUTE], [registryKey, "https://registry.example/"],
    [repositoryKey, 'https://repository.example/"quoted"?value=$&']]);
  const result = inspectSharedFooterScript(source);
  assert.deepEqual(result.keys, new Set(destinations.keys()));
  assert.equal(result.anchorCount, 3);
  const materialized = materializeSharedFooterScript(source, destinations);
  assert.equal(footerHref(materialized, "github"), destinations.get(repositoryKey));
  assert.equal(footerHref(materialized, "kindlight"), destinations.get(registryKey));
  for (const changed of [
    source.replace(/github\.href\s*=/u, "github.title ="),
    source.replace(/appendFooterLink\(network,\s*github\)/u, "appendFooterLink(registry, github)"),
    source.replace(/var github\s*=\s*element\("a"/u, 'var github = element("span"'),
    source + '\n// {{' + repositoryKey + '}}',
  ]) {
    assert.throws(() => materializeSharedFooterScript(changed, destinations), { code: "PUBLIC_REFERENCE_FOOTER_CARRIER" });
  }
  destinations.delete(repositoryKey);
  assert.throws(() => materializeSharedFooterScript(source, destinations), { code: "PUBLIC_REFERENCE_VALUE_MISSING" });
});

test("keeps the professional-profile key within one exact script carrier", async (t) => {
  await t.test("carrier outside the shared shell", async (t) => {
    const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
    await writeFile(
      join(paths.htmlRoot, "route.js"),
      `export const route = "{{${PUBLIC_AUTHOR_PROFILE_KEY}}}";\n`,
      "utf8",
    );
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PUBLIC_AUTHOR_PROFILE_KEY]: PROFILE_ROUTE },
      }),
      "PUBLIC_REFERENCE_TOKEN_SCOPE",
    );
  });

  await t.test("second carrier in the shared shell", async (t) => {
    const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
    await addProfessionalProfileScript(
      paths,
      professionalProfileScript().replace(
        'if (professionalProfileRoute.indexOf("{{PUBLIC_URL_") === -1) {',
        `var secondProfileRoute = "{{${PUBLIC_AUTHOR_PROFILE_KEY}}}";\n  if (professionalProfileRoute.indexOf("{{PUBLIC_URL_") === -1) {`,
      ),
    );
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PUBLIC_AUTHOR_PROFILE_KEY]: PROFILE_ROUTE },
      }),
      "PUBLIC_REFERENCE_PROFILE_CARRIER",
    );
  });

  for (const [label, mutate] of [
    [
      "inverted authored-token guard",
      (source) => source.replace("=== -1", "!== -1"),
    ],
    [
      "missing source-mode fallback",
      (source) => source.replace(/\s*else\s*\{[\s\S]*?\n  \}\n\}\(\)\);/u, "\n  }\n}());"),
    ],
    [
      "additional destination sink",
      (source) => source.replace(
        "professionalProfileLink.href = professionalProfileRoute;",
        "professionalProfileLink.href = professionalProfileRoute;\n    navigator.sendBeacon(professionalProfileRoute);",
      ),
    ],
    [
      "additional indirect link sink",
      (source) => source.replace(
        "network.appendChild(professionalProfileLink);",
        "navigator.sendBeacon(professionalProfileLink.href);\n    network.appendChild(professionalProfileLink);",
      ),
    ],
  ]) {
    await t.test(label, async (t) => {
      const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
      await addProfessionalProfileScript(paths, mutate(professionalProfileScript()));
      await assertContractFailure(
        materializePublicReferences({
          ...paths,
          environment: { [PUBLIC_AUTHOR_PROFILE_KEY]: PROFILE_ROUTE },
        }),
        "PUBLIC_REFERENCE_PROFILE_CARRIER",
      );
    });
  }

  await t.test("unsupported sibling key", async (t) => {
    const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
    await addProfessionalProfileScript(
      paths,
      professionalProfileScript("PUBLIC_URL_AUTHOR_OTHER_PROFILE"),
    );
    await assertContractFailure(
      materializePublicReferences({ ...paths, environment: {} }),
      "PUBLIC_REFERENCE_TOKEN_NAMESPACE",
    );
  });

  await t.test("missing destination", async (t) => {
    const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
    await addProfessionalProfileScript(paths);
    await assertContractFailure(
      materializePublicReferences({ ...paths, environment: {} }),
      "PUBLIC_REFERENCE_VALUE_MISSING",
    );
  });

  for (const [label, value, code] of [
    ["requires an absolute HTTPS destination", "profiles.example/practitioner", "PUBLIC_REFERENCE_VALUE_URL"],
    ["requires a credential-free destination", "https://person:secret@profiles.example/practitioner", "PUBLIC_REFERENCE_VALUE_CREDENTIAL"],
  ]) {
    await t.test(label, async (t) => {
      const paths = await fixture(t, "<!doctype html><html><body></body></html>\n");
      await addProfessionalProfileScript(paths);
      await assertContractFailure(
        materializePublicReferences({
          ...paths,
          environment: { [PUBLIC_AUTHOR_PROFILE_KEY]: value },
        }),
        code,
        value,
      );
    });
  }
});

test("materializes a hosted iframe while its full-view route stays on the local base artifact", async (t) => {
  const source = pageWithIframeTwins();
  const paths = await fixture(t, source);

  const result = await materializePublicReferences({
    ...paths,
    environment: { [IFRAME_KEY]: IFRAME_ROUTE },
  });

  assert.equal(result.keyCount, 1);
  assert.equal(result.occurrenceCount, 2);
  assert.equal(result.anchorCount, 1);
  assert.equal(result.iframeCount, 1);
  assert.deepEqual(result.keys, [IFRAME_KEY]);
  assert.equal(await readFile(join(paths.htmlRoot, "index.html"), "utf8"), source);

  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );
  assert.match(generated, /src="https:\/\/iframes\.vik\.guru\/v1\/core\/heart-chart\/"/);
  assert.match(generated, /data-public-src="https:\/\/iframes\.vik\.guru\/v1\/core\/heart-chart\/"/);
  assert.match(
    generated,
    /href="prototypes\/core-architectures\/chimeric-pack-v0\.1\/heart-chart\.html"/,
  );
  assert.equal(
    htmlAttribute(generated.match(/<a\b[^>]*>/i)?.[0] ?? "", "href"),
    "prototypes/core-architectures/chimeric-pack-v0.1/heart-chart.html",
  );
  assert.match(generated, /data-public-href="https:\/\/iframes\.vik\.guru\/v1\/core\/heart-chart\/"/);
  assert.match(generated, /title="HEART Chart"/);
  assert.match(generated, /loading="lazy"/);
  assert.match(generated, /sandbox="allow-scripts"/);
  assert.match(generated, /allow="clipboard-write"/);
  assert.match(generated, /referrerpolicy="no-referrer"/);
  assert.equal(generated.includes("{{PUBLIC_URL"), false);
});

test("materializes a hosted iframe only when its configured route profile matches exactly", async (t) => {
  const source = pageWithIframeTwins();
  const paths = await fixture(t, source);
  const iframeRouteManifestPath = await iframeRouteManifest(paths);

  const result = await materializePublicReferences({
    ...paths,
    iframeRouteManifestPath,
    environment: { [IFRAME_KEY]: IFRAME_ROUTE },
  });

  assert.equal(result.iframeCount, 1);
  assert.match(
    await readFile(join(paths.outputRoot, "context-canvas", "index.html"), "utf8"),
    /sandbox="allow-scripts" allow="clipboard-write"/,
  );
});

test("materializes a hosted iframe whose route earns Markdown downloads", async (t) => {
  const source = pageWithIframeTwins().replace(
    'sandbox="allow-scripts"',
    'sandbox="allow-downloads allow-scripts"',
  );
  const paths = await fixture(t, source);
  const iframeRouteManifestPath = await iframeRouteManifest(paths, {
    sandboxTokens: ["allow-downloads", "allow-scripts"],
  });

  const result = await materializePublicReferences({
    ...paths,
    iframeRouteManifestPath,
    environment: { [IFRAME_KEY]: IFRAME_ROUTE },
  });

  assert.equal(result.iframeCount, 1);
  assert.match(
    await readFile(join(paths.outputRoot, "context-canvas", "index.html"), "utf8"),
    /sandbox="allow-downloads allow-scripts" allow="clipboard-write"/,
  );
});

test("materializes a supplemental Context Canvas iframe with its local full view", async (t) => {
  const local = "conditioning-field.html";
  const source = `<!doctype html>
<html>
  <body>
    <iframe src="${local}" data-public-src="{{${CONDITIONING_IFRAME_KEY}}}" title="Conditioning Field" loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>
    <a href="${local}" data-public-href="{{${CONDITIONING_IFRAME_KEY}}}">Open Conditioning Field</a>
  </body>
</html>\n`;
  const paths = await fixture(t, source);
  const iframeRouteManifestPath = await iframeRouteManifest(paths, {
    publicAlias: "/v1/core/conditioning-field/",
    sourceFile: "conditioning-field.html",
    kind: "supplemental_instrument",
    sourceRoot: "context-canvas-project-surface/context-canvas",
    permissionsPolicy: [],
  });

  const result = await materializePublicReferences({
    ...paths,
    iframeRouteManifestPath,
    environment: { [CONDITIONING_IFRAME_KEY]: CONDITIONING_IFRAME_ROUTE },
  });

  assert.equal(result.iframeCount, 1);
  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );
  assert.match(generated, /src="https:\/\/iframes\.vik\.guru\/v1\/core\/conditioning-field\/"/);
  assert.match(generated, /href="conditioning-field\.html"/);
  assert.match(generated, /sandbox="allow-scripts"/);
  assert.doesNotMatch(generated, /\sallow=/);
});

test("rejects globally narrow iframe policies that drift from their exact route profile", async (t) => {
  const cases = [
    {
      name: "missing script grant",
      source: pageWithIframeTwins().replace('sandbox="allow-scripts"', 'sandbox=""'),
      manifest: {},
    },
    {
      name: "missing clipboard delegation",
      source: pageWithIframeTwins().replace(' allow="clipboard-write"', ""),
      manifest: {},
    },
    {
      name: "unexpected clipboard delegation",
      source: pageWithIframeTwins().replace('sandbox="allow-scripts"', 'sandbox=""'),
      manifest: { sandboxTokens: [], permissionsPolicy: [] },
    },
    {
      name: "unmatched configured route",
      source: pageWithIframeTwins(),
      manifest: { publicAlias: "/v1/core/strategy-canvas/", sourceFile: "strategy-canvas.html" },
    },
    {
      name: "wrong local path with the expected basename",
      source: pageWithIframeTwins().replaceAll(
        "prototypes/core-architectures/chimeric-pack-v0.1/heart-chart.html",
        "prototypes/alternate-pack/heart-chart.html",
      ),
      manifest: {},
    },
  ];

  for (const entry of cases) {
    await t.test(entry.name, async (t) => {
      const paths = await fixture(t, entry.source);
      const iframeRouteManifestPath = await iframeRouteManifest(paths, entry.manifest);
      await assertContractFailure(
        materializePublicReferences({
          ...paths,
          iframeRouteManifestPath,
          environment: { [IFRAME_KEY]: IFRAME_ROUTE },
        }),
        "PUBLIC_REFERENCE_IFRAME_POLICY",
      );
      await assert.rejects(
        readFile(join(paths.outputRoot, ".public-reference-materialization.json")),
        { code: "ENOENT" },
      );
    });
  }
});

test("keeps hosted-route metadata aligned while the full-view route stays local", async (t) => {
  const source = pageWithIframeTwins().replace(
    "  </body>",
    `    <script type="application/ld+json">{"contentUrl":"{{${IFRAME_KEY}}}"}</script>\n  </body>`,
  );
  const paths = await fixture(t, source);

  const result = await materializePublicReferences({
    ...paths,
    environment: { [IFRAME_KEY]: IFRAME_ROUTE },
  });
  assert.equal(result.occurrenceCount, 3);
  assert.equal(result.anchorCount, 1);
  assert.equal(result.iframeCount, 1);
  assert.equal(result.jsonLdCount, 1);

  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );
  assert.deepEqual(jsonLdBodies(generated).map((body) => JSON.parse(body)), [
    { contentUrl: IFRAME_ROUTE },
  ]);
  assert.match(
    generated,
    /<a href="prototypes\/core-architectures\/chimeric-pack-v0\.1\/heart-chart\.html" data-public-href="https:\/\/iframes\.vik\.guru\/v1\/core\/heart-chart\/">/,
  );
  assert.equal(
    htmlAttribute(generated.match(/<a\b[^>]*>/i)?.[0] ?? "", "href"),
    "prototypes/core-architectures/chimeric-pack-v0.1/heart-chart.html",
  );
});

test("treats a different Windows drive as a separate tree", () => {
  assert.equal(
    isPublicReferencePathWithin("C:\\source", "D:\\output", win32),
    false,
  );
  assert.equal(
    isPublicReferencePathWithin("C:\\source", "C:\\source\\child", win32),
    true,
  );
});

test("resolves repeated keys and JSON-LD arrays through one configuration value", async (t) => {
  const html = `<a href='{{${PRIMARY_KEY}}}'>First</a>
<a href="{{${SECONDARY_KEY}}}">Second</a>
<script type="application/ld+json">{"isBasedOn":"{{${PRIMARY_KEY}}}","citation":["{{${PRIMARY_KEY}}}","{{${SECONDARY_KEY}}}"]}</script>`;
  const paths = await fixture(t, html);
  await writeFile(
    join(paths.htmlRoot, "second.html"),
    `<a href="{{${PRIMARY_KEY}}}">Repeated</a>`,
    "utf8",
  );

  const environment = {
    [PRIMARY_KEY]: "https://registry.example/first",
    [SECONDARY_KEY]: "https://registry.example/second",
  };
  await materializePublicReferences({ ...paths, environment });

  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );
  const [jsonLd] = jsonLdBodies(generated).map((body) => JSON.parse(body));
  assert.equal(jsonLd.isBasedOn, environment[PRIMARY_KEY]);
  assert.deepEqual(jsonLd.citation, [
    environment[PRIMARY_KEY],
    environment[SECONDARY_KEY],
  ]);
  assert.equal(generated.includes("{{PUBLIC_URL"), false);
  assert.match(
    await readFile(join(paths.outputRoot, "context-canvas", "second.html"), "utf8"),
    /https:\/\/registry\.example\/first/,
  );
});

test("preserves the accepted generation when required configuration is missing", async (t) => {
  const paths = await fixture(t, pageWithTwin());
  await materializePublicReferences({
    ...paths,
    environment: { [PRIMARY_KEY]: "https://registry.example/accepted" },
  });
  const accepted = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );

  await assertContractFailure(
    materializePublicReferences({ ...paths, environment: {} }),
    "PUBLIC_REFERENCE_VALUE_MISSING",
  );
  assert.equal(
    await readFile(join(paths.outputRoot, "context-canvas", "index.html"), "utf8"),
    accepted,
  );
});

test("rejects unsuitable destinations without echoing their values", async (t) => {
  const cases = [
    ["http://registry.example/reading", "PUBLIC_REFERENCE_VALUE_PROTOCOL"],
    [
      "https://reader:private-value@registry.example/reading",
      "PUBLIC_REFERENCE_VALUE_CREDENTIAL",
    ],
    [
      "https://registry.example/reading?access_token=private-value",
      "PUBLIC_REFERENCE_VALUE_CREDENTIAL",
    ],
    [
      "https://registry.example/reading#route?X-Amz-Signature=private-value",
      "PUBLIC_REFERENCE_VALUE_CREDENTIAL",
    ],
    ["not a URL", "PUBLIC_REFERENCE_VALUE_URL"],
    ["https://registry.example/reading\u0007", "PUBLIC_REFERENCE_VALUE_CONTROL_CHARACTER"],
    [" https://registry.example/reading", "PUBLIC_REFERENCE_VALUE_WHITESPACE"],
  ];

  for (const [index, [value, code]] of cases.entries()) {
    await t.test(code, async (t) => {
      const paths = await fixture(t, pageWithTwin());
      await assertContractFailure(
        materializePublicReferences({
          ...paths,
          environment: { [PRIMARY_KEY]: value },
        }),
        code,
        value,
      );
      assert.equal(index >= 0, true);
    });
  }
});

test("rejects hosted iframe destinations outside their exact route contract", async (t) => {
  const credentialedDestination = new URL(
    "https://iframes.vik.guru/v1/core/heart-chart/",
  );
  credentialedDestination.username = "route-contract-test";

  const cases = [
    ["http://iframes.vik.guru/v1/core/heart-chart/", "PUBLIC_REFERENCE_VALUE_PROTOCOL"],
    [
      credentialedDestination.href,
      "PUBLIC_REFERENCE_VALUE_CREDENTIAL",
    ],
    [
      "https://iframes.vik.guru:8443/v1/core/heart-chart/",
      "PUBLIC_REFERENCE_IFRAME_PORT",
    ],
    [
      "https://iframes.vik.guru:443/v1/core/heart-chart/",
      "PUBLIC_REFERENCE_IFRAME_PORT",
    ],
    ["https://cdn.vik.guru/v1/core/heart-chart/", "PUBLIC_REFERENCE_IFRAME_HOST"],
    ["https://iframes.vik.guru/cdn-raster/heart-chart/", "PUBLIC_REFERENCE_IFRAME_ROUTE"],
    ["https://iframes.vik.guru/v1/core/heart-chart", "PUBLIC_REFERENCE_IFRAME_ROUTE"],
    [
      "https://iframes.vik.guru/v1/core/../core/heart-chart/",
      "PUBLIC_REFERENCE_IFRAME_ROUTE",
    ],
    ["https://iframes.vik.guru/v1/core/heart/chart/", "PUBLIC_REFERENCE_IFRAME_ROUTE"],
    [
      "https://iframes.vik.guru/v1/core/heart-chart/?width=960",
      "PUBLIC_REFERENCE_IFRAME_ROUTE",
    ],
    [
      "https://iframes.vik.guru/v1/core/heart-chart/#detail",
      "PUBLIC_REFERENCE_IFRAME_ROUTE",
    ],
    [
      "https://iframes.vik.guru/v1/core/strategy-canvas/",
      "PUBLIC_REFERENCE_IFRAME_KEY_MISMATCH",
    ],
  ];

  for (const [value, code] of cases) {
    await t.test(code, async (t) => {
      const paths = await fixture(t, pageWithIframeTwins());
      await assertContractFailure(
        materializePublicReferences({
          ...paths,
          environment: { [IFRAME_KEY]: value },
        }),
        code,
        value,
      );
    });
  }
});

test("requires explicit hosted iframe carriers and complete local fallbacks", async (t) => {
  const cases = [
    [
      `<iframe data-public-src="{{${IFRAME_KEY}}}" title="HEART Chart"></iframe>`,
      "PUBLIC_REFERENCE_IFRAME_FALLBACK",
    ],
    [
      `<a href="prototypes/core/heart-chart.html" data-public-src="{{${IFRAME_KEY}}}">Open</a>`,
      "PUBLIC_REFERENCE_IFRAME_CARRIER",
    ],
    [
      `<iframe src="https://example.test/heart-chart.html" data-public-src="{{${IFRAME_KEY}}}"></iframe>`,
      "PUBLIC_REFERENCE_IFRAME_FALLBACK",
    ],
    [
      `<iframe src="javascript&#58;alert(1)" data-public-src="{{${IFRAME_KEY}}}"></iframe>`,
      "PUBLIC_REFERENCE_IFRAME_FALLBACK",
    ],
    [
      `<iframe src="prototypes/core/heart-chart.html" data-public-src="${IFRAME_KEY}"></iframe>`,
      "PUBLIC_REFERENCE_IFRAME_CARRIER",
    ],
    [
      `<iframe src="prototypes/core/heart-chart.html" data-public-src="{{${PRIMARY_KEY}}}"></iframe>`,
      "PUBLIC_REFERENCE_IFRAME_CARRIER",
    ],
    [
      `<iframe src="prototypes/core/heart-chart.html" data-public-src="{{${IFRAME_KEY}}}"></iframe>`,
      "PUBLIC_REFERENCE_IFRAME_KEY_MISMATCH",
    ],
    [
      `<a href="prototypes/core/heart-chart.html" data-public-href="{{${IFRAME_KEY}}}">Open</a>`,
      "PUBLIC_REFERENCE_IFRAME_KEY_MISMATCH",
    ],
    [
      `<iframe src="prototypes/core/heart-chart.html" data-public-src="{{${IFRAME_KEY}}}"></iframe>
       <a href="prototypes/core/strategy-canvas.html" data-public-href="{{PUBLIC_URL_IFRAME_CORE_STRATEGY_CANVAS}}">Open</a>`,
      "PUBLIC_REFERENCE_IFRAME_KEY_MISMATCH",
    ],
    [
      `<iframe src="prototypes/core/heart-chart.html" data-public-src="{{${IFRAME_KEY}}}"></iframe>
       <a href="prototypes/core/other-chart.html" data-public-href="{{${IFRAME_KEY}}}">Open</a>`,
      "PUBLIC_REFERENCE_IFRAME_FALLBACK",
    ],
  ];

  for (const [html, code] of cases) {
    await t.test(code, async (t) => {
      const paths = await fixture(t, html);
      await assertContractFailure(
        materializePublicReferences({
          ...paths,
          environment: { [IFRAME_KEY]: IFRAME_ROUTE },
        }),
        code,
      );
    });
  }
});

test("allows structured data to identify a hosted instrument without embedding it", async (t) => {
  const paths = await fixture(
    t,
    `<script type="application/ld+json">{"contentUrl":"{{${IFRAME_KEY}}}"}</script>`,
  );
  await materializePublicReferences({
    ...paths,
    environment: { [IFRAME_KEY]: IFRAME_ROUTE },
  });
  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );
  assert.deepEqual(jsonLdBodies(generated).map((body) => JSON.parse(body)), [
    { contentUrl: IFRAME_ROUTE },
  ]);
});

test("requires a minimal explicit policy on hosted iframe carriers", async (t) => {
  const source = pageWithIframeTwins();
  const cases = [
    source.replace(' title="HEART Chart"', ""),
    source.replace(' loading="lazy"', ""),
    source.replace(' sandbox="allow-scripts"', ""),
    source.replace(' referrerpolicy="no-referrer"', ""),
    source.replace(' loading="lazy"', ' loading="auto"'),
    source.replace(' sandbox="allow-scripts"', ' sandbox="allow-scripts allow-same-origin"'),
    source.replace(' allow="clipboard-write"', ' allow="camera"'),
  ];

  for (const [index, html] of cases.entries()) {
    await t.test(`policy case ${index + 1}`, async (t) => {
      const paths = await fixture(t, html);
      await assertContractFailure(
        materializePublicReferences({
          ...paths,
          environment: { [IFRAME_KEY]: IFRAME_ROUTE },
        }),
        "PUBLIC_REFERENCE_IFRAME_POLICY",
      );
    });
  }
});

test("accepts only scoped public tokens in their complete carriers", async (t) => {
  const cases = [
    [
      '<a href="{{PUBLIC_URL_OTHER_READING}}">Reading</a>',
      "PUBLIC_REFERENCE_TOKEN_NAMESPACE",
    ],
    [
      `<p>{{${PRIMARY_KEY}}}</p>`,
      "PUBLIC_REFERENCE_TOKEN_CARRIER",
    ],
    [
      `<a href="${PRIMARY_KEY}">Reading</a>`,
      "PUBLIC_REFERENCE_TOKEN_LOOKALIKE",
    ],
    [
      "<p>{{PUBLIC_URL_</p>",
      "PUBLIC_REFERENCE_UNRESOLVED",
    ],
    [
      `<a href="https://${APP_NOTION_HOST}/p/private-coordinate">Reading</a>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      `<a href="https://${SITE_NOTION_HOST}/private-coordinate">Reading</a>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      `<a href="//${WORKSPACE_NOTION_HOST}/private-coordinate">Reading</a>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      `<a href="https://${WORKSPACE_NOTION_HOST}/private-coordinate">Reading</a>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      `<a href="https://ignored@${APP_NOTION_HOST}/p/private-coordinate">Reading</a>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      `<a href="https:&#x2F;&#x2F;${APP_NOTION_HOST}/p/private-coordinate">Reading</a>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      `<a href="https&colon;&sol;&sol;${APP_NOTION_HOST}/p/private-coordinate">Reading</a>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      String.raw`<script type="application/ld+json">{"url":"https:\/\/${APP_NOTION_HOST}\/p\/private-coordinate"}</script>`,
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
    [
      (String.raw`<script type="application/ld+json">{"url":"https:\u002f\u002fapp\u002e` + String.raw`notion\u002ecom\/p\/private-coordinate"}</script>`),
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    ],
  ];

  for (const [html, code] of cases) {
    await t.test(code, async (t) => {
      const paths = await fixture(t, html);
      await assertContractFailure(
        materializePublicReferences({ ...paths, environment: {} }),
        code,
      );
    });
  }
});

test("scans the complete copied subtree for routes, tokens, and embedded configuration", async (t) => {
  await t.test("direct route in a non-HTML file", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await writeFile(
      join(paths.sourceRoot, "route.json"),
      JSON.stringify({ route: `https://${APP_NOTION_HOST}/p/private-coordinate` }),
      "utf8",
    );
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PRIMARY_KEY]: "https://registry.example/one" },
      }),
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
    );
  });

  await t.test("token outside materialized HTML", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await writeFile(
      join(paths.sourceRoot, "route.js"),
      `export const route = "{{${PRIMARY_KEY}}}";`,
      "utf8",
    );
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PRIMARY_KEY]: "https://registry.example/one" },
      }),
      "PUBLIC_REFERENCE_TOKEN_SCOPE",
    );
  });

  await t.test("configuration inside copied source", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await writeFile(
      join(paths.sourceRoot, ".env.public"),
      `${PRIMARY_KEY}=https://registry.example/one\n`,
      "utf8",
    );
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PRIMARY_KEY]: "https://registry.example/one" },
      }),
      "PUBLIC_REFERENCE_SOURCE_CONFIG",
    );
  });
});

test("rejects ambiguous file configuration while ignoring unrelated process values", async (t) => {
  await t.test("duplicate required key", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await writeFile(
      paths.configPath,
      `${PRIMARY_KEY}=https://registry.example/one\n${PRIMARY_KEY}=https://registry.example/two\n`,
      "utf8",
    );
    await assertContractFailure(
      materializePublicReferences({ ...paths, environment: {} }),
      "PUBLIC_REFERENCE_CONFIG_DUPLICATE",
    );
  });

  await t.test("public key outside the supported namespaces", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await writeFile(
      paths.configPath,
      `${PRIMARY_KEY}=https://registry.example/one\nPUBLIC_URL_OTHER_UNUSED=https://registry.example/unused\n`,
      "utf8",
    );
    await assertContractFailure(
      materializePublicReferences({ ...paths, environment: {} }),
      "PUBLIC_REFERENCE_CONFIG_NAMESPACE",
    );
  });

  await t.test("unused Registry key remains additive", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await writeFile(
      paths.configPath,
      `${PRIMARY_KEY}=https://registry.example/one\nPUBLIC_URL_REGISTRY_UNUSED=https://registry.example/unused\n`,
      "utf8",
    );
    await materializePublicReferences({ ...paths, environment: {} });
  });

  await t.test("unrelated process key", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await materializePublicReferences({
      ...paths,
      environment: {
        [PRIMARY_KEY]: "https://registry.example/one",
        UNRELATED_RUNTIME_VALUE: "kept outside the materializer",
      },
    });
  });
});

test("bounds source and output trees and replaces only tool-owned generations", async (t) => {
  await t.test("overlapping output", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        outputRoot: join(paths.sourceRoot, "generated"),
        environment: { [PRIMARY_KEY]: "https://registry.example/one" },
      }),
      "PUBLIC_REFERENCE_PATH_OVERLAP",
    );
  });

  await t.test("source symlink", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await writeFile(join(paths.sourceRoot, "asset.txt"), "asset", "utf8");
    if (
      !(await symlinkOrSkip(
        t,
        "asset.txt",
        join(paths.sourceRoot, "linked-asset.txt"),
        "file",
      ))
    ) {
      return;
    }
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PRIMARY_KEY]: "https://registry.example/one" },
      }),
      "PUBLIC_REFERENCE_SOURCE_SYMLINK",
    );
  });

  await t.test("unowned existing output", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    await mkdir(paths.outputRoot, { recursive: true });
    await writeFile(join(paths.outputRoot, "keep.txt"), "keep", "utf8");
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PRIMARY_KEY]: "https://registry.example/one" },
      }),
      "PUBLIC_REFERENCE_OUTPUT_OWNERSHIP",
    );
    assert.equal(await readFile(join(paths.outputRoot, "keep.txt"), "utf8"), "keep");
  });

  await t.test("symbolic output parent", async (t) => {
    const paths = await fixture(t, pageWithTwin());
    const external = await mkdtemp(join(tmpdir(), "public-reference-output-target-"));
    t.after(() => rm(external, { recursive: true, force: true }));
    if (!(await symlinkOrSkip(t, external, join(paths.root, "generated"), "dir"))) {
      return;
    }
    await assertContractFailure(
      materializePublicReferences({
        ...paths,
        environment: { [PRIMARY_KEY]: "https://registry.example/one" },
      }),
      "PUBLIC_REFERENCE_OUTPUT_PARENT",
    );
  });
});

test("a successful rebuild replaces the complete prior generation", async (t) => {
  const paths = await fixture(t, pageWithTwin());
  await materializePublicReferences({
    ...paths,
    environment: { [PRIMARY_KEY]: "https://registry.example/first" },
  });
  await writeFile(join(paths.outputRoot, "stale.txt"), "stale", "utf8");

  await materializePublicReferences({
    ...paths,
    environment: { [PRIMARY_KEY]: "https://registry.example/second" },
  });
  await assert.rejects(readFile(join(paths.outputRoot, "stale.txt")), {
    code: "ENOENT",
  });
  assert.match(
    await readFile(join(paths.outputRoot, "context-canvas", "index.html"), "utf8"),
    /https:\/\/registry\.example\/second/,
  );
});

test("retains the recovery generation when publish and automatic restore both fail", async (t) => {
  const paths = await fixture(t, pageWithTwin());
  await materializePublicReferences({
    ...paths,
    environment: { [PRIMARY_KEY]: "https://registry.example/accepted" },
  });

  let renameCall = 0;
  const publishRename = async (source, destination) => {
    renameCall += 1;
    if (renameCall === 1) return rename(source, destination);
    throw new Error("synthetic rename failure");
  };
  await assertContractFailure(
    materializePublicReferences({
      ...paths,
      environment: { [PRIMARY_KEY]: "https://registry.example/replacement" },
      publishRename,
    }),
    "PUBLIC_REFERENCE_OUTPUT_RESTORE",
  );

  const outputParent = dirname(paths.outputRoot);
  const recoveries = (await readdir(outputParent)).filter((name) =>
    name.startsWith(".public-references-"),
  );
  assert.equal(recoveries.length, 1);
  const recoveryRoot = join(outputParent, recoveries[0]);
  const accepted = await readFile(
    join(recoveryRoot, "previous-generation", "context-canvas", "index.html"),
    "utf8",
  );
  assert.match(accepted, /https:\/\/registry\.example\/accepted/);
  assert.equal(renameCall, 3);
});

test("canonicalizes configured URLs and keeps JSON-LD inside its script element", async (t) => {
  const paths = await fixture(t, pageWithTwin());
  const configured = "https://REGISTRY.example/read?next=</script><p>outside</p>";
  const expected = new URL(configured).href;
  await materializePublicReferences({
    ...paths,
    environment: { [PRIMARY_KEY]: configured },
  });

  const generated = await readFile(
    join(paths.outputRoot, "context-canvas", "index.html"),
    "utf8",
  );
  assert.equal(generated.includes("</script><p>outside</p>"), false);
  const bodies = jsonLdBodies(generated);
  assert.equal(bodies.length, 1);
  assert.equal(JSON.parse(bodies[0]).citation, expected);
  assert.equal((generated.match(/<script\b/gi) ?? []).length, 1);
  assert.equal((generated.match(/<\/script>/gi) ?? []).length, 1);
});

test("the repository source materializes from discovered keys without frozen route counts", async (t) => {
  const inventory = await inspectPublicReferenceSource();
  assert.ok(inventory.keys.size > 0);
  assert.ok(inventory.occurrenceCount > 0);
  for (const key of inventory.keys) {
    assert.equal(
      key.startsWith(PUBLIC_REFERENCE_NAMESPACE) ||
        key.startsWith(PUBLIC_EXTERNAL_NAMESPACE) ||
        key.startsWith(PUBLIC_IFRAME_NAMESPACE) ||
        key.startsWith(PUBLIC_PAGE_NAMESPACE) ||
        key.startsWith(PUBLIC_ASSET_NAMESPACE) ||
        key.startsWith(PUBLIC_SCHEMA_NAMESPACE) ||
        key.startsWith(PUBLIC_SKILL_NAMESPACE) ||
        key === PUBLIC_AUTHOR_PROFILE_KEY,
      true,
    );
  }
  assert.equal(inventory.keys.has(IFRAME_KEY), true);
  assert.equal(inventory.iframeCount, 0);

  const expectedLocalFallback =
    "prototypes/core-architectures/chimeric-pack-v0.1/heart-chart-chimeric-prototype-v0.1.6.html";
  const escapedLocalFallback = expectedLocalFallback.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
  const carrierSource = await readFile(
    join(
      PUBLIC_REFERENCE_SOURCE,
      "context-canvas/core-architectures-orientation-index.html",
    ),
    "utf8",
  );
  assert.match(
    carrierSource,
    new RegExp(`src=["']${IFRAME_ROUTE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`),
  );
  assert.match(
    carrierSource,
    new RegExp(`href=["']${escapedLocalFallback}["']`),
  );
  assert.doesNotMatch(carrierSource, /data-public-(?:src|href)=/i);
  await readFile(
    join(
      PUBLIC_REFERENCE_SOURCE,
      "context-canvas",
      expectedLocalFallback,
    ),
    "utf8",
  );

  const example = await readFile(join(dirname(PUBLIC_REFERENCE_SOURCE), ".env.public.example"), "utf8");
  const exampleKeys = new Set(
    [...example.matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map((match) => match[1]),
  );
  assert.deepEqual([...exampleKeys], [PUBLIC_AUTHOR_PROFILE_KEY]);

  const registryKeys = [...inventory.keys]
    .filter((key) => key.startsWith(PUBLIC_REFERENCE_NAMESPACE))
    .sort();
  const registryReference = await loadRegistryReferenceBinding({
    path: DEFAULT_REGISTRY_REFERENCE_BINDING_PATH,
    requiredKeys: registryKeys,
  });
  assert.equal(registryReference.destinations.size, registryKeys.length);
  assert.equal(registryReference.receipt.atlas.publicRoot, "https://kindlight.systems/");
  const routeKeys = [...inventory.keys]
    .filter((key) =>
      key.startsWith(PUBLIC_IFRAME_NAMESPACE) ||
      key.startsWith(PUBLIC_PAGE_NAMESPACE) ||
      key.startsWith(PUBLIC_ASSET_NAMESPACE) ||
      key.startsWith(PUBLIC_SCHEMA_NAMESPACE) ||
      key.startsWith(PUBLIC_SKILL_NAMESPACE))
    .sort();
  const routeReference = await loadPublicRouteReferenceBinding({
    path: DEFAULT_PUBLIC_ROUTE_REFERENCE_BINDING_PATH,
    requiredKeys: routeKeys,
  });
  assert.equal(routeReference.destinations.size, routeKeys.length);

  const mediaManifest = JSON.parse(await readFile(
    new URL('../../planning/media-publication/video-publication-manifest.v0.1.json', import.meta.url), 'utf8',
  ));
  const publishedMovies = new Set(mediaManifest.families.map(
    family => new URL(family.carriers.movie.public_path, mediaManifest.public_origin).href,
  ));
  for (const record of inventory.htmlFiles) {
    if (!/^context-canvas\/[^/]+\.html$/u.test(record.safePath)) continue;
    for (const anchor of record.source.matchAll(/<a\b[^>]*?\shref\s*=\s*(["'])(https?:\/\/[^"']+)\1/giu)) {
      assert.ok(publishedMovies.has(anchor[2]),
        `${record.safePath}: bind external anchors through their reviewed destination owner`);
    }
  }
  const before = new Map();
  const materializedRecords = [
    ...inventory.htmlFiles,
    ...inventory.sitemapFiles,
    ...inventory.scriptFiles,
  ];
  for (const record of materializedRecords) {
    if (record.inspection.occurrenceCount === 0) continue;
    before.set(record.path, await readFile(record.path, "utf8"));
  }

  const root = await mkdtemp(join(tmpdir(), "public-reference-repository-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const environment = { [PUBLIC_AUTHOR_PROFILE_KEY]: PROFILE_ROUTE };
  const outputRoot = join(root, "context-canvas-project-surface");
  const result = await materializePublicReferences({
    outputRoot,
    outputBoundaryRoot: root,
    configPath: join(root, "no-config-file"),
    environment,
  });

  const externalKeys = [...inventory.keys].filter((key) => key.startsWith(PUBLIC_EXTERNAL_NAMESPACE));
  const externalReference = await loadExternalReferenceBinding({ requiredKeys: externalKeys });
  for (const record of materializedRecords) {
    if (record.inspection.occurrenceCount === 0) continue;
    assert.equal(await readFile(record.path, "utf8"), before.get(record.path));
    const generated = await readFile(join(outputRoot, record.safePath), "utf8");
    assert.doesNotMatch(generated, /\{\{PUBLIC_URL_[A-Z0-9_]+\}\}/);
    assert.doesNotMatch(generated, /registry\.example|%7B%7BPUBLIC_URL_/i);
    if (inventory.htmlFiles.includes(record)) {
      const hrefs = source => [...source.matchAll(/<a\b[^>]*?\shref\s*=\s*(["'])([^"']*)\1/giu)].map(match => match[2]);
      const original = hrefs(before.get(record.path));
      const resolved = hrefs(generated);
      assert.equal(resolved.length, original.length, `${record.safePath} retains its anchor population`);
      for (const [index, href] of original.entries()) {
        const key = /^\{\{(PUBLIC_URL_[A-Z0-9_]+)\}\}$/u.exec(href)?.[1];
        if (!key) continue;
        const url = externalReference.destinations.get(key) ?? registryReference.destinations.get(key) ?? routeReference.destinations.get(key);
        assert.equal(resolved[index].replaceAll('&amp;', '&'), url, `${record.safePath} anchor ${index + 1}: ${key}`);
      }
    }
    for (const key of record.inspection.keys) {
      if (key.startsWith(PUBLIC_EXTERNAL_NAMESPACE)) {
        assert.ok(generated.includes(externalReference.destinations.get(key).replaceAll("&", "&amp;")), `${key} reaches ${record.safePath}`);
      }
    }
    for (const body of jsonLdBodies(generated)) {
      if (body.includes("https://kindlight.systems/")) JSON.parse(body);
    }
  }

  assert.equal(result.registryReference.bindingCount, registryKeys.length);
  assert.equal(result.routeReference.bindingCount, routeKeys.length);
  const marker = JSON.parse(
    await readFile(join(outputRoot, ".public-reference-materialization.json"), "utf8"),
  );
  assert.equal(marker.format, 3);
  assert.equal(marker.registry_reference.bindingCount, registryKeys.length);
  assert.equal(marker.registry_reference.atlas.referenceVersion, "0.2.1");
  assert.equal(marker.route_reference.bindingCount, routeKeys.length);
  assert.equal(marker.external_reference.bindingCount, externalKeys.length);
  const generatedAbout = await readFile(join(outputRoot, 'context-canvas/index.html'), 'utf8');
  assert.ok(generatedAbout.includes('poster="../img/media/super-reel-encore-plate.webp"'));
  assert.ok(generatedAbout.includes('<source src="https://vik.guru/v1-cdn/video/super-reel-encore-desktop/v0.1.1/movie.mp4"'));

  const generatedShell = await readFile(
    join(outputRoot, "context-canvas/canvas-shell.js"),
    "utf8",
  );
  assert.equal(footerHref(generatedShell, "kindlight"), registryReference.destinations.get("PUBLIC_URL_REGISTRY_ENTERPRISE_HUMAN_AI_PRACTITIONER_REGISTRY"));
  assert.equal(footerHref(generatedShell, "github"), externalReference.destinations.get("PUBLIC_URL_EXTERNAL_GITHUB_HUMAN_AI_SYSTEMS_EXEMPLARS"));
  assert.match(generatedShell, /var professionalProfileRoute\s*=\s*"https:\/\/profiles\.example\/practitioner";/);
  assert.match(generatedShell, /professionalProfileLink\.href\s*=\s*professionalProfileRoute/);

  const generatedCarrierSource = await readFile(
    join(
      outputRoot,
      "context-canvas/core-architectures-orientation-index.html",
    ),
    "utf8",
  );
  assert.match(
    generatedCarrierSource,
    new RegExp(`src=["']${IFRAME_ROUTE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`),
    "Registry-link materialization preserves the active iframe route",
  );
  assert.match(
    generatedCarrierSource,
    new RegExp(`href=["']${escapedLocalFallback}["']`),
    "Registry-link materialization preserves the repository-local full view",
  );
});

test('external selections retain their declared carriers and reject build overrides', async () => {
  const external = await loadExternalReferenceBinding();
  const html = `<link rel="license" href="{{PUBLIC_URL_EXTERNAL_APACHE_LICENSE}}">
    <a href="{{PUBLIC_URL_EXTERNAL_GITHUB_PROFILE}}">Source code</a>
    <video poster="fallback.jpg" data-video-poster="{{PUBLIC_URL_EXTERNAL_PLATE_HISTORY_POSTER}}">
      <source type="video/mp4" src="{{PUBLIC_URL_EXTERNAL_ABOUT_SEQUENCE_VIDEO}}">
    </video>`;
  const inspection = inspectPublicReferenceHtml(html, 'about', null, null, external.destinations);
  const destinations = await resolvePublicReferenceDestinations(inspection.keys, {
    configurationSource: '', environment: {}, externalDestinations: external.destinations,
  });
  const result = materializePublicReferenceHtml(html, destinations, 'about', null, null, external.destinations);
  assert.match(result, /href="https:\/\/github\.com\/driftframestudios"/);
  assert.match(result, /poster="fallback.jpg"/);
  assert.doesNotMatch(result, /\{\{PUBLIC_URL/);
  assert.throws(() => inspectPublicReferenceHtml(
    '<link rel="license" href="{{PUBLIC_URL_EXTERNAL_GITHUB_PROFILE}}">',
    'about', null, null, external.destinations,
  ), /not selected for license/);
  await assert.rejects(resolvePublicReferenceDestinations(inspection.keys, {
    configurationSource: '', environment: { PUBLIC_URL_EXTERNAL_GITHUB_PROFILE: 'https://other.example/' },
    externalDestinations: external.destinations,
  }), { code: 'PUBLIC_REFERENCE_EXTERNAL_OVERRIDE' });
});

test('Code to Score anchors preserve both Free Play sections and the supporting readings', async () => {
  const external = await loadExternalReferenceBinding();
  const routes = new Map([
    ['PUBLIC_URL_EXTERNAL_CODE_TO_SCORE', '/'],
    ['PUBLIC_URL_EXTERNAL_CODE_TO_SCORE_ARRANGEMENT', '/freeplay#arrangement'],
    ['PUBLIC_URL_EXTERNAL_CODE_TO_SCORE_EVALS', '/freeplay#evals'],
    ['PUBLIC_URL_EXTERNAL_CODE_TO_SCORE_STREAM', '/stream'],
    ['PUBLIC_URL_EXTERNAL_CODE_TO_SCORE_TRIAL', '/planning/local-model-trial'],
    ['PUBLIC_URL_EXTERNAL_CODE_TO_SCORE_MCP', '/score/stdio'],
    ['PUBLIC_URL_EXTERNAL_CODE_TO_SCORE_BLUEPRINT', '/planning/ai-systems-service-blueprint'],
  ]);
  const page = 'context-canvas/code-to-score.html';
  const source = await readFile(join(PUBLIC_REFERENCE_SOURCE, page), 'utf8');
  const { keys } = inspectPublicReferenceHtml(source, page, null, null, external.destinations);
  for (const [key, path] of routes) {
    assert.ok(keys.has(key), key);
    assert.equal(external.destinations.get(key), 'https://infratone.org' + path);
  }
});

test('Showcase film links share their source and keep captions on their own track', async () => {
  const external = await loadExternalReferenceBinding();
  for (const name of ['code-to-score', 'making-the-work-visible', 'adjustable-2x2']) {
    const page = 'context-canvas/' + name + '.html';
    const source = await readFile(join(PUBLIC_REFERENCE_SOURCE, page), 'utf8');
    assert.doesNotMatch(source, /https:\/\/vik\.guru\/v1-cdn\/video/);
    const videos = [...source.matchAll(/<video\b[^>]*>[\s\S]*?<\/video>/g)];
    assert.ok(videos.length);
    for (const [video] of videos) {
      const html = materializePublicReferenceHtml(video, new Map(external.destinations.entries()), page, null, null, external.destinations);
      const movie = html.match(/<source src="([^"]+)"/)?.[1];
      assert.ok(movie?.endsWith('/movie.mp4'));
      assert.ok(html.includes('href="' + movie + '"'));
      assert.ok(html.includes('poster="' + new URL('poster.webp', movie).href + '"'));
      if (name === 'code-to-score') assert.ok(html.includes('src="' + new URL('captions.en.vtt', movie).href + '"'));
    }
  }
  assert.throws(() => inspectPublicReferenceHtml(
    '<track kind="metadata" src="{{PUBLIC_URL_EXTERNAL_CODE_TO_SCORE_TOUR_CAPTIONS}}">',
    'code-to-score', null, null, external.destinations,
  ), { code: 'PUBLIC_REFERENCE_EXTERNAL_CARRIER' });
});

test('external binding requires exact keys, public destinations and distinct tokens', () => {
  const binding = {
    $schema: './context-canvas-external-bindings.schema.json',
    id: 'context-canvas.external-public-reference-bindings.v1', version: '1',
    bindings: [{ token: 'PUBLIC_URL_EXTERNAL_EXAMPLE', url: 'https://example.org/reading',
      allowed_carriers: ['anchor'], selection_basis: 'Reviewed public reading.' }],
  };
  const parse = (value = binding, options) => parseExternalReferenceBinding(Buffer.from(JSON.stringify(value)), options);
  assert.equal(parse(binding, { requiredKeys: ['PUBLIC_URL_EXTERNAL_EXAMPLE'] }).destinations.get('PUBLIC_URL_EXTERNAL_EXAMPLE'),
    'https://example.org/reading');
  assert.throws(() => parse(binding, { requiredKeys: [] }), /covers the authored semantic tokens exactly/);
  assert.throws(() => parse({ ...binding, bindings: [...binding.bindings, ...binding.bindings] }), /unique semantic token/);
  assert.throws(() => parse({ ...binding, bindings: [
    ...binding.bindings, { ...binding.bindings[0], token: 'PUBLIC_URL_EXTERNAL_ANOTHER' },
  ] }), /Reuse the existing semantic token/);
  const view = 'https://kindlight.ai/?section=profile';
  assert.equal(parse({ ...binding, bindings: [{ ...binding.bindings[0], url: view }] })
    .destinations.get('PUBLIC_URL_EXTERNAL_EXAMPLE'), view);
  for (const url of ['http://example.org/', 'https://person:secret@example.org/', 'https://example.org/?token=value',
    'https://other.example/?section=profile', 'https://kindlight.ai/other?section=profile',
    'https://kindlight.ai/?section=other', 'https://kindlight.ai/?section=profile&extra=value',
    'https://kindlight.ai/?section=profile#private', 'https://tc39.es/ecma262/#unreviewed',
    'https://infratone.org/freeplay#unreviewed', 'https://infratone.org/stream#arrangement',
    'https://other.example/freeplay#evals', 'https://infratone.org/freeplay?extra=1#evals',
    'https://fhir.epic.com/Specifications?api=anything', 'https://example.org/?', 'https://example.org/#']) {
    assert.throws(() => parse({ ...binding, bindings: [{ ...binding.bindings[0], url }] }), /normalized public HTTPS/);
  }
});
