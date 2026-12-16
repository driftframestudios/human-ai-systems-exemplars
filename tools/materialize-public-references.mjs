import './node-runtime-admission.mjs';
import { parse } from 'acorn';
import { isDirectExecution } from './check-node-runtime.mjs';
import {
  cp,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  join,
  posix,
  relative,
  resolve,
  sep,
} from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

import {
  DEFAULT_REGISTRY_REFERENCE_BINDING_PATH,
  RegistryReferenceContractError,
  isRegistryReferenceDestinationAuthority,
  loadRegistryReferenceBinding,
} from "./registry-reference-contract.mjs";
import {
  DEFAULT_PUBLIC_ROUTE_REFERENCE_BINDING_PATH,
  PublicRouteReferenceContractError,
  assertPublicRouteReferenceCarrier,
  isPublicRouteReferenceDestinationAuthority,
  loadPublicRouteReferenceBinding,
} from "./public-route-reference-contract.mjs";
import {
  DEFAULT_EXTERNAL_REFERENCE_BINDING_PATH,
  ExternalReferenceContractError,
  isExternalReferenceDestinationAuthority,
  loadExternalReferenceBinding,
} from "./external-reference-contract.mjs";

const REPOSITORY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const PUBLIC_REFERENCE_SOURCE = join(
  REPOSITORY_ROOT,
  "context-canvas-project-surface",
);
export const PUBLIC_REFERENCE_HTML_ROOT = join(
  PUBLIC_REFERENCE_SOURCE,
  "context-canvas",
);
export const PUBLIC_REFERENCE_OUTPUT = join(
  REPOSITORY_ROOT,
  ".public-reference-build",
  "context-canvas-project-surface",
);
export const PUBLIC_REFERENCE_CONFIG = join(REPOSITORY_ROOT, ".env.public");
export const PUBLIC_IFRAME_ROUTE_MANIFEST = join(
  REPOSITORY_ROOT,
  "core-architectures-chimeric-prototype-current-pack-v0.1",
  "public-iframe-route-manifest-v1.json",
);
export const PUBLIC_REFERENCE_NAMESPACE = "PUBLIC_URL_REGISTRY_";
export const PUBLIC_IFRAME_NAMESPACE = "PUBLIC_URL_IFRAME_";
export const PUBLIC_PAGE_NAMESPACE = "PUBLIC_URL_PAGE_";
export const PUBLIC_ASSET_NAMESPACE = "PUBLIC_URL_ASSET_";
export const PUBLIC_SCHEMA_NAMESPACE = "PUBLIC_URL_SCHEMA_";
export const PUBLIC_SKILL_NAMESPACE = "PUBLIC_URL_SKILL_";
export const PUBLIC_EXTERNAL_NAMESPACE = "PUBLIC_URL_EXTERNAL_";
export const PUBLIC_AUTHOR_PROFILE_KEY =
  "PUBLIC_URL_AUTHOR_PROFESSIONAL_PROFILE";

const OUTPUT_MARKER = ".public-reference-materialization.json";
const OUTPUT_FORMAT = 3;
const PUBLIC_REFERENCE_NAMESPACES = [
  PUBLIC_REFERENCE_NAMESPACE,
  PUBLIC_IFRAME_NAMESPACE,
  PUBLIC_PAGE_NAMESPACE,
  PUBLIC_ASSET_NAMESPACE,
  PUBLIC_SCHEMA_NAMESPACE,
  PUBLIC_SKILL_NAMESPACE,
  PUBLIC_EXTERNAL_NAMESPACE,
];
const PUBLIC_ROUTE_NAMESPACES = [
  PUBLIC_IFRAME_NAMESPACE,
  PUBLIC_PAGE_NAMESPACE,
  PUBLIC_ASSET_NAMESPACE,
  PUBLIC_SCHEMA_NAMESPACE,
  PUBLIC_SKILL_NAMESPACE,
];
const PUBLIC_IFRAME_LOCAL_ROOT =
  "context-canvas/prototypes/core-architectures/chimeric-pack-v0.1";
const PUBLIC_IFRAME_CONTEXT_CANVAS_SOURCE_ROOT =
  "context-canvas-project-surface/context-canvas";
const PUBLIC_FOOTER_SCRIPT_PATH = posix.join(
  "context-canvas",
  "canvas-shell.js",
);
const EXACT_TOKEN = /^PUBLIC_URL_(?:REGISTRY|IFRAME|PAGE|ASSET|SCHEMA|SKILL|EXTERNAL)_[A-Z0-9_]+$/;
const EXACT_IFRAME_TOKEN = /^PUBLIC_URL_IFRAME_[A-Z0-9_]+$/;
const TOKEN_OCCURRENCE = /\{\{(PUBLIC_URL[^{}\s]*)\}\}/g;
const PUBLIC_KEY_LOOKALIKE = /PUBLIC_URL(?:_[A-Za-z0-9]+)+/;
const URL_CANDIDATE = /(?:\bhttps?:)?\/\/[^\s"'<>]+/gi;
const HTML_URL_ENTITIES = new Map([
  ["amp", "&"],
  ["bsol", "\\"],
  ["colon", ":"],
  ["commat", "@"],
  ["equals", "="],
  ["NewLine", "\n"],
  ["num", "#"],
  ["percnt", "%"],
  ["period", "."],
  ["quest", "?"],
  ["sol", "/"],
  ["Tab", "\t"],
]);
const CREDENTIAL_PARAMETER_NAMES = new Set([
  "accesstoken",
  "apikey",
  "auth",
  "authorization",
  "authtoken",
  "bearer",
  "clientsecret",
  "credential",
  "credentials",
  "idtoken",
  "jwt",
  "key",
  "password",
  "passwd",
  "refreshtoken",
  "sastoken",
  "secret",
  "sharedaccesssignature",
  "sig",
  "signature",
  "token",
]);

export class PublicReferenceContractError extends Error {
  constructor(code, message) {
    super(`${code}: ${message}`);
    this.name = "PublicReferenceContractError";
    this.code = code;
  }
}

export class PublicReferenceOperationalError extends Error {
  constructor(code, message, options) {
    super(`${code}: ${message}`, options);
    this.name = "PublicReferenceOperationalError";
    this.code = code;
  }
}

export function isPublicReferencePathWithin(
  parent,
  candidate,
  pathFunctions = { isAbsolute, relative, sep },
) {
  const path = pathFunctions.relative(parent, candidate);
  return (
    path === "" ||
    (!pathFunctions.isAbsolute(path) &&
      path !== ".." &&
      !path.startsWith(`..${pathFunctions.sep}`))
  );
}

function assertSeparateTrees(sourceRoot, outputRoot) {
  const source = resolve(sourceRoot);
  const output = resolve(outputRoot);
  if (
    isPublicReferencePathWithin(source, output) ||
    isPublicReferencePathWithin(output, source)
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_PATH_OVERLAP",
      "the authored source and generated output must be separate trees",
    );
  }
}

async function lstatIfPresent(path) {
  try {
    return await lstat(path);
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

function decodeHtmlUrlReferences(value) {
  return value
    .replace(/&#(?:x([0-9a-f]+)|([0-9]+));?/gi, (reference, hex, decimal) => {
      const codePoint = Number.parseInt(hex ?? decimal, hex ? 16 : 10);
      if (!Number.isSafeInteger(codePoint) || codePoint > 0x10ffff) return reference;
      try {
        return String.fromCodePoint(codePoint);
      } catch {
        return reference;
      }
    })
    .replace(/&([A-Za-z]+);/g, (reference, name) =>
      HTML_URL_ENTITIES.get(name) ?? reference,
    );
}

function decodeBackslashUrlEscapes(value) {
  return value
    .replace(/\\u\{([0-9a-f]{1,6})\}/gi, (escape, hex) => {
      const codePoint = Number.parseInt(hex, 16);
      if (codePoint > 0x10ffff) return escape;
      try {
        return String.fromCodePoint(codePoint);
      } catch {
        return escape;
      }
    })
    .replace(/\\u([0-9a-f]{4})/gi, (_escape, hex) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/\\x([0-9a-f]{2})/gi, (_escape, hex) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replaceAll("\\/", "/");
}

function urlTextVariants(value) {
  const htmlDecoded = decodeHtmlUrlReferences(value);
  return new Set([
    value,
    htmlDecoded,
    decodeBackslashUrlEscapes(value),
    decodeBackslashUrlEscapes(htmlDecoded),
  ]);
}

function isNotionPageHost(host) {
  const hostname = host.toLowerCase();

  return (
    hostname === "app.notion.com" ||
    hostname === "notion.so" ||
    hostname === "www.notion.so" ||
    hostname.endsWith(".notion.so") ||
    hostname === "notion.site" ||
    hostname.endsWith(".notion.site")
  );
}

function containsDirectNotionPageUrl(html) {
  for (const variant of urlTextVariants(html)) {
    for (const match of variant.matchAll(URL_CANDIDATE)) {
      const candidate = match[0].replaceAll("&amp;", "&");
      try {
        const url = new URL(
          candidate.startsWith("//") ? `https:${candidate}` : candidate,
        );
        if (isNotionPageHost(url.hostname)) return true;
      } catch {
        // Malformed URL-like text is handled by its owning HTML or token contract.
      }
    }
  }
  return false;
}

async function prepareOutputParent(boundaryRoot, outputRoot) {
  const boundary = resolve(boundaryRoot);
  const output = resolve(outputRoot);
  const outputParent = dirname(output);
  if (
    !isPublicReferencePathWithin(boundary, output) ||
    output === boundary
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_OUTPUT_BOUNDARY",
      "the generated output must remain inside its owned build boundary",
    );
  }

  const boundaryState = await lstatIfPresent(boundary);
  if (
    !boundaryState?.isDirectory() ||
    boundaryState.isSymbolicLink()
  ) {
    throw new PublicReferenceOperationalError(
      "PUBLIC_REFERENCE_OUTPUT_BOUNDARY",
      "the generated-output boundary is unavailable or symbolic",
    );
  }

  let current = boundary;
  for (const component of relative(boundary, outputParent).split(sep)) {
    if (component === "") continue;
    current = join(current, component);
    const state = await lstatIfPresent(current);
    if (!state) break;
    if (!state.isDirectory() || state.isSymbolicLink()) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_OUTPUT_PARENT",
        "the generated-output path crosses a non-directory or symbolic-link component",
      );
    }
  }

  await mkdir(outputParent, { recursive: true });
  const [boundaryRealPath, parentRealPath] = await Promise.all([
    realpath(boundary),
    realpath(outputParent),
  ]);
  if (!isPublicReferencePathWithin(boundaryRealPath, parentRealPath)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_OUTPUT_PARENT",
      "the generated-output parent resolves outside its owned build boundary",
    );
  }
  return outputParent;
}

function tokenOccurrences(value) {
  return [...value.matchAll(TOKEN_OCCURRENCE)].map((match) => ({
    key: match[1],
    index: match.index,
    text: match[0],
  }));
}

function tokenBearingJsonBlocks(html) {
  const blocks = [];
  const scriptPattern = /<script\b[^>]*>[\s\S]*?<\/script>/gi;

  for (const match of html.matchAll(scriptPattern)) {
    const script = match[0];
    const openEnd = script.indexOf(">");
    const closeStart = script.toLowerCase().lastIndexOf("</script>");
    const open = script.slice(0, openEnd + 1);
    const body = script.slice(openEnd + 1, closeStart);
    if (!/\btype\s*=\s*(["'])application\/ld\+json\1/i.test(open)) continue;
    if (!body.includes("PUBLIC_URL")) continue;

    const carriers = [];
    for (const token of tokenOccurrences(body)) {
      const before = body[token.index - 1];
      const after = body[token.index + token.text.length];
      if (before !== '"' || after !== '"') continue;
      carriers.push(token);
    }

    blocks.push({ body, carriers });
  }

  return blocks;
}

function anchorTokenCarriers(html) {
  const carriers = [];
  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const tag = match[0];
    const href = /\shref\s*=\s*(["'])\{\{(PUBLIC_URL_(?:REGISTRY|PAGE|ASSET|SCHEMA|SKILL|IFRAME|EXTERNAL)_[A-Z0-9_]+)\}\}\1/i.exec(tag);
    if (href) carriers.push({ key: href[2], tag, carrier: "anchor" });
  }
  return carriers;
}

function metadataTokenCarriers(html) {
  const carriers = [];
  const acceptedMetaNames = new Set([
    "og:image",
    "og:url",
    "twitter:image",
  ]);

  for (const match of html.matchAll(/<(link|meta)\b[^>]*>/gi)) {
    const tag = match[0];
    const tagName = match[1].toLowerCase();
    const carrierName = tagName === "link" ? "href" : "content";
    const carrierMatches = attributeMatches(tag, carrierName);
    if (carrierMatches.length === 0) continue;
    const token = /^\{\{(PUBLIC_URL_(?:PAGE|ASSET)_[A-Z0-9_]+)\}\}$/.exec(
      carrierMatches[0][2],
    );
    if (token === null) continue;

    let carrier;
    if (tagName === "link") {
      const relation = attributeMatches(tag, "rel");
      if (relation.length !== 1 || relation[0][2].toLowerCase() !== "canonical") {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_METADATA_CARRIER",
          "a token-bearing link metadata carrier must be the canonical link",
        );
      }
      carrier = "canonical";
    } else {
      const property = attributeMatches(tag, "property")[0]?.[2];
      const name = attributeMatches(tag, "name")[0]?.[2];
      const metadataName = (property ?? name ?? "").toLowerCase();
      if (!acceptedMetaNames.has(metadataName)) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_METADATA_CARRIER",
          `a token-bearing meta carrier must use one of ${[...acceptedMetaNames].join(", ")}`,
        );
      }
      carrier = metadataName === "og:url"
        ? "open_graph_url"
        : metadataName === "og:image"
          ? "open_graph_image"
          : "twitter_image";
    }
    carriers.push({
      key: token[1],
      tag,
      tagName,
      carrierName,
      carrier,
    });
  }
  return carriers;
}

function usesTrackedRouteAuthority(key) {
  return PUBLIC_ROUTE_NAMESPACES.some((namespace) => key.startsWith(namespace));
}

function externalAttributeCarriers(html) {
  const carriers = [];
  const profiles = {
    link: [{ attribute: "href", carrier: "license" }],
    source: [{ attribute: "src", carrier: "video_source" }],
    track: [{ attribute: "src", carrier: "video_caption" }],
    video: [
      { attribute: "poster", carrier: "video_poster" },
      { attribute: "data-video-poster", carrier: "video_poster" },
    ],
  };
  for (const match of html.matchAll(/<(link|source|track|video)\b[^>]*>/gi)) {
    const tag = match[0];
    const tagName = match[1].toLowerCase();
    for (const profile of profiles[tagName]) {
      const values = attributeMatches(tag, profile.attribute);
      const token = /^\{\{(PUBLIC_URL_EXTERNAL_[A-Z0-9_]+)\}\}$/.exec(values[0]?.[2] ?? "");
      if (token === null) continue;
      if (values.length !== 1 ||
          (profile.carrier === "license" && attributeMatches(tag, "rel")[0]?.[2] !== "license") ||
          (profile.carrier === "video_caption" && attributeMatches(tag, "kind")[0]?.[2] !== "captions") ||
          (profile.carrier === "video_source" && attributeMatches(tag, "type")[0]?.[2] !== "video/mp4")) {
        throw new PublicReferenceContractError("PUBLIC_REFERENCE_EXTERNAL_CARRIER",
          `${token[1]} needs its declared license or video carrier`);
      }
      carriers.push({ key: token[1], tag, ...profile });
    }
  }
  return carriers;
}

function assertExternalCarrier(authority, key, carrier, safePath) {
  if (!key.startsWith(PUBLIC_EXTERNAL_NAMESPACE) || authority === null) return;
  if (!isExternalReferenceDestinationAuthority(authority)) {
    throw new PublicReferenceContractError("PUBLIC_REFERENCE_EXTERNAL_BINDING",
      "external references require the immutable authority returned by their binding contract");
  }
  authority.assertTokenCarrier(key, carrier, safePath);
}

function assertTrackedRouteCarrier(authority, key, carrier, safePath) {
  if (!usesTrackedRouteAuthority(key) || authority === null) return;
  if (!isPublicRouteReferenceDestinationAuthority(authority)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_ROUTE_BINDING",
      "typed public routes require the immutable authority returned by the route binding contract",
    );
  }
  assertPublicRouteReferenceCarrier(authority, key, carrier, safePath);
}

function attributeMatches(tag, name) {
  const pattern = new RegExp(
    `(?:^|\\s)${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`,
    "gi",
  );
  return [...tag.matchAll(pattern)];
}

function assertLocalIframeFallback(value, key, safePath, attribute) {
  if (
    typeof value !== "string" ||
    value === "" ||
    value.trim() !== value ||
    /[\x00-\x1F\x7F]/.test(value) ||
    value.startsWith("//") ||
    value.startsWith("#") ||
    value.startsWith("?") ||
    value.includes("&") ||
    value.includes("\\") ||
    /^[A-Za-z][A-Za-z0-9+.-]*:/.test(value) ||
    value.includes("{{PUBLIC_URL")
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_FALLBACK",
      `${key} needs one complete repository-local ${attribute} fallback in ${safePath}`,
    );
  }
}

function iframeTokenCarriers(html, safePath) {
  const carriers = [];
  for (const match of html.matchAll(/<([A-Za-z][A-Za-z0-9:-]*)\b[^>]*>/g)) {
    const tag = match[0];
    const tagName = match[1].toLowerCase();
    const publicSrc = attributeMatches(tag, "data-public-src");
    const publicHref = attributeMatches(tag, "data-public-href");
    if (publicSrc.length === 0 && publicHref.length === 0) continue;

    const expected =
      tagName === "iframe"
        ? {
            publicMatches: publicSrc,
            publicName: "data-public-src",
            localName: "src",
          }
        : tagName === "a"
          ? {
              publicMatches: publicHref,
              publicName: "data-public-href",
              localName: "href",
            }
          : null;
    const hasUnexpectedCarrier =
      publicSrc.length + publicHref.length !== 1 ||
      (tagName === "iframe" && publicHref.length > 0) ||
      (tagName === "a" && publicSrc.length > 0);
    if (!expected || hasUnexpectedCarrier) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_IFRAME_CARRIER",
        `${safePath} pairs data-public-src with iframe src and data-public-href with anchor href`,
      );
    }

    const publicValue = expected.publicMatches[0][2];
    const token = /^\{\{(PUBLIC_URL[^{}\s]*)\}\}$/.exec(publicValue);
    if (!token || !EXACT_IFRAME_TOKEN.test(token[1])) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_IFRAME_CARRIER",
        `${safePath} carries each hosted iframe destination as one complete ${PUBLIC_IFRAME_NAMESPACE} token`,
      );
    }

    const localMatches = attributeMatches(tag, expected.localName);
    if (localMatches.length !== 1) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_IFRAME_FALLBACK",
        `${token[1]} needs one complete repository-local ${expected.localName} fallback in ${safePath}`,
      );
    }
    assertLocalIframeFallback(
      localMatches[0][2],
      token[1],
      safePath,
      expected.localName,
    );
    carriers.push({
      key: token[1],
      localFallback: localMatches[0][2],
      tagName,
      tag,
      carrier: tagName === "iframe" ? "iframe_source" : "iframe_full_view",
    });
  }
  return carriers;
}

function requiredHostedIframeAttribute(tag, name, key, safePath, { allowEmpty = false } = {}) {
  const matches = attributeMatches(tag, name);
  if (
    matches.length !== 1 ||
    (!allowEmpty && matches[0][2].trim().length === 0) ||
    matches[0][2].trim() !== matches[0][2]
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY",
      `${key} needs one explicit ${name} attribute on its hosted iframe in ${safePath}`,
    );
  }
  return matches[0][2];
}

function assertHostedIframePolicy(carrier, safePath, iframeCarrierPolicies = null) {
  const { key, tag } = carrier;
  requiredHostedIframeAttribute(tag, "title", key, safePath);
  const loading = requiredHostedIframeAttribute(tag, "loading", key, safePath);
  const sandbox = requiredHostedIframeAttribute(
    tag,
    "sandbox",
    key,
    safePath,
    { allowEmpty: true },
  );
  const referrerPolicy = requiredHostedIframeAttribute(
    tag,
    "referrerpolicy",
    key,
    safePath,
  );

  if (loading !== "lazy" || referrerPolicy !== "no-referrer") {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY",
      `${key} needs loading=lazy and referrerpolicy=no-referrer in ${safePath}`,
    );
  }

  const sandboxTokens = sandbox.split(/\s+/).filter(Boolean);
  if (
    new Set(sandboxTokens).size !== sandboxTokens.length ||
    sandboxTokens.some((token) => !["allow-downloads", "allow-scripts"].includes(token))
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY",
      `${key} may grant only its observed download and script sandbox capabilities in ${safePath}`,
    );
  }

  const allowMatches = attributeMatches(tag, "allow");
  if (allowMatches.length > 1) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY",
      `${key} may carry at most one narrow allow attribute in ${safePath}`,
    );
  }
  const allowFeatures = (allowMatches[0]?.[2] ?? "")
    .split(";")
    .map((value) => value.trim())
    .filter(Boolean);
  if (
    new Set(allowFeatures).size !== allowFeatures.length ||
    allowFeatures.some((feature) => feature !== "clipboard-write")
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY",
      `${key} may delegate only the observed clipboard-write feature in ${safePath}`,
    );
  }

  if (iframeCarrierPolicies === null) return;
  const expected = iframeCarrierPolicies.get(key);
  if (expected === undefined) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY",
      `${key} needs a route-manifest carrier profile in ${safePath}`,
    );
  }
  const normalizedSafePath = safePath.split(sep).join("/");
  const normalizedFallback = posix.normalize(
    posix.join(posix.dirname(normalizedSafePath), carrier.localFallback),
  );
  if (
    normalizedFallback !== expected.localFallback ||
    sandboxTokens.length !== expected.sandboxTokens.length ||
    sandboxTokens.some((token, index) => token !== expected.sandboxTokens[index]) ||
    allowFeatures.length !== expected.allowFeatures.length ||
    allowFeatures.some((feature, index) => feature !== expected.allowFeatures[index])
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY",
      `${key} must match the route source and exact sandbox and Permissions Policy profile in ${safePath}`,
    );
  }
}

export function inspectPublicReferenceHtml(
  html,
  safePath = "Context Canvas HTML",
  iframeCarrierPolicies = null,
  routeDestinations = null,
  externalDestinations = null,
) {
  if (containsDirectNotionPageUrl(html)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
      `${safePath} contains a direct Notion page route; use a Registry-scoped semantic key`,
    );
  }

  const tokens = tokenOccurrences(html);
  for (const token of tokens) {
    if (!EXACT_TOKEN.test(token.key)) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_TOKEN_NAMESPACE",
        `${safePath} contains a public-reference token outside ${PUBLIC_REFERENCE_NAMESPACES.join(" or ")}`,
      );
    }
  }

  const anchors = anchorTokenCarriers(html);
  const metadataCarriers = metadataTokenCarriers(html);
  const externalAttributes = externalAttributeCarriers(html);
  const iframeCarriers = iframeTokenCarriers(html, safePath);
  const jsonBlocks = tokenBearingJsonBlocks(html);
  const jsonCarriers = jsonBlocks.flatMap((block) => block.carriers);
  const carrierCount =
    anchors.length +
    metadataCarriers.length +
    externalAttributes.length +
    iframeCarriers.length +
    jsonCarriers.length;

  if (carrierCount !== tokens.length) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_TOKEN_CARRIER",
      `${safePath} must carry each public-reference token as a complete Registry anchor, hosted iframe data carrier, or JSON-LD string value`,
    );
  }

  for (const carrier of anchors) {
    assertExternalCarrier(externalDestinations, carrier.key, carrier.carrier, safePath);
    assertTrackedRouteCarrier(
      routeDestinations,
      carrier.key,
      carrier.carrier,
      safePath,
    );
  }
  for (const carrier of externalAttributes) {
    assertExternalCarrier(externalDestinations, carrier.key, carrier.carrier, safePath);
  }
  for (const carrier of metadataCarriers) {
    assertTrackedRouteCarrier(
      routeDestinations,
      carrier.key,
      carrier.carrier,
      safePath,
    );
  }
  for (const carrier of iframeCarriers) {
    assertTrackedRouteCarrier(
      routeDestinations,
      carrier.key,
      carrier.carrier,
      safePath,
    );
  }
  for (const carrier of jsonCarriers) {
    assertExternalCarrier(externalDestinations, carrier.key, "jsonld", safePath);
    assertTrackedRouteCarrier(
      routeDestinations,
      carrier.key,
      "jsonld",
      safePath,
    );
  }

  const embeddedIframeKeys = new Set();
  const fullViewIframeKeys = new Set();
  const firstFallback = new Map();
  const conflictingFallbacks = new Set();
  for (const { key, tagName, localFallback } of iframeCarriers) {
    if (tagName === "iframe") embeddedIframeKeys.add(key);
    if (tagName === "a") fullViewIframeKeys.add(key);
    if (!firstFallback.has(key)) firstFallback.set(key, localFallback);
    else if (firstFallback.get(key) !== localFallback) conflictingFallbacks.add(key);
  }
  const iframeKeys = new Set([
    ...embeddedIframeKeys,
    ...fullViewIframeKeys,
  ]);
  for (const key of iframeKeys) {
    if (!embeddedIframeKeys.has(key) || !fullViewIframeKeys.has(key)) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_IFRAME_KEY_MISMATCH",
        `${key} must identify both the hosted iframe and its full-view anchor in ${safePath}`,
      );
    }
    if (conflictingFallbacks.has(key)) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_IFRAME_FALLBACK",
        `${key} must use the same repository-local fallback for its iframe and full-view anchor in ${safePath}`,
      );
    }
  }
  for (const carrier of iframeCarriers.filter(({ tagName }) => tagName === "iframe")) {
    assertHostedIframePolicy(carrier, safePath, iframeCarrierPolicies);
  }
  // A structured-data object can identify a manifest-owned hosted instrument
  // without embedding that instrument on the same page. Visible iframe
  // carriers retain the stricter paired iframe/full-view contract above.

  const withoutExactTokens = html.replace(
    /\{\{PUBLIC_URL_(?:REGISTRY|IFRAME|PAGE|ASSET|SCHEMA|SKILL|EXTERNAL)_[A-Z0-9_]+\}\}/g,
    "",
  );
  if (withoutExactTokens.includes("{{PUBLIC_URL")) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_UNRESOLVED",
      `${safePath} contains an incomplete public-reference token`,
    );
  }
  if (PUBLIC_KEY_LOOKALIKE.test(withoutExactTokens)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_TOKEN_LOOKALIKE",
      `${safePath} contains a public-reference key without its complete token carrier`,
    );
  }

  for (const block of jsonBlocks) {
    try {
      JSON.parse(block.body);
    } catch {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_JSON_SOURCE",
        `${safePath} contains token-bearing JSON-LD that does not parse`,
      );
    }
  }

  return {
    keys: new Set(tokens.map((token) => token.key)),
    occurrenceCount: tokens.length,
    anchorCount:
      anchors.length +
      iframeCarriers.filter((carrier) => carrier.tagName === "a").length,
    iframeCount: iframeCarriers.filter(
      (carrier) => carrier.tagName === "iframe",
    ).length,
    metadataCount: metadataCarriers.length,
    externalAttributeCount: externalAttributes.length,
    jsonLdCount: jsonCarriers.length,
  };
}

export function inspectPublicReferenceSitemap(
  source,
  safePath = "context-canvas/sitemap.xml",
  routeDestinations = null,
) {
  const tokens = tokenOccurrences(source);
  const carriers = [...source.matchAll(
    /<loc>\s*\{\{(PUBLIC_URL_PAGE_[A-Z0-9_]+)\}\}\s*<\/loc>/g,
  )].map((match) => ({ key: match[1] }));
  if (
    tokens.some((token) => !token.key.startsWith(PUBLIC_PAGE_NAMESPACE)) ||
    carriers.length !== tokens.length
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_SITEMAP_CARRIER",
      `${safePath} must carry each public page token as one complete loc value`,
    );
  }
  for (const carrier of carriers) {
    assertTrackedRouteCarrier(
      routeDestinations,
      carrier.key,
      "sitemap",
      safePath,
    );
  }
  const withoutExactTokens = source.replace(
    /\{\{PUBLIC_URL_PAGE_[A-Z0-9_]+\}\}/g,
    "",
  );
  if (
    withoutExactTokens.includes("{{PUBLIC_URL") ||
    PUBLIC_KEY_LOOKALIKE.test(withoutExactTokens)
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_SITEMAP_CARRIER",
      `${safePath} contains a public-reference key outside an exact loc carrier`,
    );
  }
  return {
    keys: new Set(tokens.map((token) => token.key)),
    occurrenceCount: tokens.length,
    sitemapCount: carriers.length,
  };
}

export function materializePublicReferenceSitemap(
  source,
  destinations,
  safePath = "context-canvas/sitemap.xml",
  routeDestinations = null,
) {
  const expected = inspectPublicReferenceSitemap(
    source,
    safePath,
    routeDestinations,
  );
  let sitemapCount = 0;
  const materialized = source.replace(
    /(<loc>\s*)\{\{(PUBLIC_URL_PAGE_[A-Z0-9_]+)\}\}(\s*<\/loc>)/g,
    (_carrier, opening, key, closing) => {
      const value = destinations.get(key);
      if (value === undefined) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_VALUE_MISSING",
          `${key} needs an approved destination before ${safePath} can materialize`,
        );
      }
      sitemapCount += 1;
      return `${opening}${value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}${closing}`;
    },
  );
  if (
    sitemapCount !== expected.sitemapCount ||
    materialized.includes("{{PUBLIC_URL")
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_SITEMAP_COUNT",
      `${safePath} did not materialize every accepted loc carrier`,
    );
  }
  return materialized;
}

function normalizedSafePath(safePath) {
  return safePath.split(sep).join("/");
}

const footerAnchorOwners = new Map([
  ["PUBLIC_URL_REGISTRY_ENTERPRISE_HUMAN_AI_PRACTITIONER_REGISTRY", ["kindlight", "registry"]],
  ["PUBLIC_URL_EXTERNAL_GITHUB_HUMAN_AI_SYSTEMS_EXEMPLARS", ["github", "network"]],
]);

function inspectFooterAnchorAssignments(source, tokens, safePath) {
  let program;
  try {
    program = parse(source, { ecmaVersion: "latest" });
  } catch {
    throw new PublicReferenceContractError("PUBLIC_REFERENCE_FOOTER_CARRIER",
      `${safePath} needs valid JavaScript to inspect its footer anchor assignments`);
  }
  const shell = program.body[0]?.expression?.callee?.body?.body;
  const statements = shell?.find(node => node.type === "FunctionDeclaration" && node.id.name === "installFooter")?.body.body ?? [];
  for (const [key, [link, parent]] of footerAnchorOwners) {
    const occurrences = tokens.filter(token => token.key === key);
    const assignment = statements.findIndex(({ expression }) =>
      expression?.type === "AssignmentExpression" && expression.operator === "=" &&
      expression.left.type === "MemberExpression" && !expression.left.computed &&
      expression.left.object.name === link && expression.left.property.name === "href" &&
      expression.right.type === "Literal" && expression.right.value === `{{${key}}}` &&
      expression.right.start + 1 === occurrences[0]?.index);
    const declaration = statements[assignment - 1]?.declarations?.[0];
    const appended = statements.slice(assignment + 1).some(({ expression }) =>
      expression?.type === "CallExpression" && expression.callee.name === "appendFooterLink" &&
      expression.arguments[0]?.name === parent && expression.arguments[1]?.name === link);
    if (occurrences.length !== 1 || assignment < 0 || declaration?.id?.name !== link ||
        declaration.init?.callee?.name !== "element" || declaration.init.arguments[0]?.value !== "a" || !appended) {
      throw new PublicReferenceContractError("PUBLIC_REFERENCE_FOOTER_CARRIER",
        `${safePath} needs one ${key} token as the href of its ${link} footer anchor`);
    }
  }
}

export function inspectSharedFooterScript(
  source,
  safePath = PUBLIC_FOOTER_SCRIPT_PATH,
) {
  if (normalizedSafePath(safePath) !== PUBLIC_FOOTER_SCRIPT_PATH) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_TOKEN_SCOPE",
      `${safePath} is outside the approved shared footer script carrier`,
    );
  }
  const tokens = tokenOccurrences(source);
  if (tokens.length === 0) {
    if (PUBLIC_KEY_LOOKALIKE.test(source)) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_TOKEN_LOOKALIKE",
        `${safePath} contains a public-reference key without its complete token carrier`,
      );
    }
    return {
      keys: new Set(),
      occurrenceCount: 0,
      anchorCount: 0,
      iframeCount: 0,
      jsonLdCount: 0,
    };
  }

  if (tokens.some(({ key }) => key !== PUBLIC_AUTHOR_PROFILE_KEY && !footerAnchorOwners.has(key))) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_TOKEN_NAMESPACE",
      `${safePath} may carry only the approved footer anchor and professional-profile tokens`,
    );
  }
  if (tokens.filter(({ key }) => key === PUBLIC_AUTHOR_PROFILE_KEY).length !== 1) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_PROFILE_CARRIER",
      `${safePath} needs exactly one professional-profile token carrier`,
    );
  }

  const assignmentPattern = new RegExp(
    `\\bvar\\s+professionalProfileRoute\\s*=\\s*(["'])\\{\\{${PUBLIC_AUTHOR_PROFILE_KEY}\\}\\}\\1\\s*;`,
    "g",
  );
  const assignments = [...source.matchAll(assignmentPattern)];
  const routeUses = source.match(/\bprofessionalProfileRoute\b/g) ?? [];
  const linkUses = source.match(/\bprofessionalProfileLink\b/g) ?? [];
  const guardedLinkPattern = /if\s*\(professionalProfileRoute\.indexOf\(["']\{\{PUBLIC_URL_["']\)\s*===\s*-1\)\s*\{[\s\S]*?\bvar\s+professionalProfileLink\s*=\s*element\(["']a["'],\s*["']["'],\s*["']Professional profile["']\)\s*;[\s\S]*?\bprofessionalProfileLink\.href\s*=\s*professionalProfileRoute\s*;[\s\S]*?\bnetwork\.appendChild\(professionalProfileLink\)\s*;?\s*\}\s*else\s*\{[\s\S]*?\bnetwork\.appendChild\(\s*element\(\s*["']span["'],\s*["']super-footer__reserved["'],\s*["']Professional profile available in the public build["'],?\s*\)\s*,?\s*\)\s*;?\s*\}/g;
  const guardedLinks = [...source.matchAll(guardedLinkPattern)];
  if (
    assignments.length !== 1 ||
    routeUses.length !== 3 ||
    linkUses.length !== 4 ||
    guardedLinks.length !== 1
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_PROFILE_CARRIER",
      `${safePath} needs one guarded professional-profile link, its source-mode availability text, and no additional destination sinks`,
    );
  }

  if (tokens.some(({ key }) => footerAnchorOwners.has(key))) inspectFooterAnchorAssignments(source, tokens, safePath);
  const withoutExactToken = source.replace(TOKEN_OCCURRENCE, "");
  if (PUBLIC_KEY_LOOKALIKE.test(withoutExactToken)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_TOKEN_LOOKALIKE",
      `${safePath} contains a public-reference key outside its approved shared footer carriers`,
    );
  }

  return {
    keys: new Set(tokens.map(({ key }) => key)),
    occurrenceCount: tokens.length,
    anchorCount: tokens.length,
    iframeCount: 0,
    jsonLdCount: 0,
  };
}

async function inventoryTree(sourceRoot, htmlRoot, iframeCarrierPolicies = null) {
  const sourceState = await lstatIfPresent(sourceRoot);
  if (!sourceState?.isDirectory() || sourceState.isSymbolicLink()) {
    throw new PublicReferenceOperationalError(
      "PUBLIC_REFERENCE_SOURCE_UNAVAILABLE",
      "the authored public-reference source directory is unavailable",
    );
  }
  if (!isPublicReferencePathWithin(sourceRoot, htmlRoot)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_HTML_SCOPE",
      "the authored HTML root must be inside the copied source tree",
    );
  }

  const files = [];
  const htmlFiles = [];
  const sitemapFiles = [];
  const scriptFiles = [];
  const keys = new Set();
  let occurrenceCount = 0;
  let anchorCount = 0;
  let iframeCount = 0;
  let jsonLdCount = 0;

  async function visit(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name));

    for (const entry of entries) {
      const path = join(directory, entry.name);
      const safePath = relative(sourceRoot, path);
      if (entry.isSymbolicLink()) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_SOURCE_SYMLINK",
          `${safePath} is a symbolic link; the materialized subtree accepts regular files and directories`,
        );
      }
      if (entry.isDirectory()) {
        await visit(path);
        continue;
      }
      if (!entry.isFile()) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_SOURCE_ENTRY",
          `${safePath} is not a regular file or directory`,
        );
      }

      if (entry.name === ".env" || entry.name.startsWith(".env.")) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_SOURCE_CONFIG",
          `${safePath} is configuration inside the copied source tree; keep build settings in their ignored external receiver`,
        );
      }

      files.push(safePath);
      const contents = await readFile(path);
      const searchable = contents.toString("utf8");
      if (containsDirectNotionPageUrl(searchable)) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_DIRECT_NOTION_URL",
          `${safePath} contains a direct Notion page route; use a Registry-scoped semantic key or keep the coordinate in the authorized resolver`,
        );
      }

      const isMaterializedHtml =
        isPublicReferencePathWithin(htmlRoot, path) &&
        extname(path).toLowerCase() === ".html";
      const isMaterializedSitemap =
        isPublicReferencePathWithin(htmlRoot, path) &&
        entry.name === "sitemap.xml";
      if (!isMaterializedHtml) {
        if (isMaterializedSitemap) {
          const inspection = inspectPublicReferenceSitemap(searchable, safePath);
          sitemapFiles.push({ path, safePath, inspection, source: searchable });
          occurrenceCount += inspection.occurrenceCount;
          for (const key of inspection.keys) keys.add(key);
          continue;
        }
        if (normalizedSafePath(safePath) === PUBLIC_FOOTER_SCRIPT_PATH) {
          const inspection = inspectSharedFooterScript(searchable, safePath);
          scriptFiles.push({ path, safePath, inspection, source: searchable });
          occurrenceCount += inspection.occurrenceCount;
          anchorCount += inspection.anchorCount;
          for (const key of inspection.keys) keys.add(key);
          continue;
        }
        if (searchable.includes("{{PUBLIC_URL")) {
          throw new PublicReferenceContractError(
            "PUBLIC_REFERENCE_TOKEN_SCOPE",
            `${safePath} contains a public-reference token outside materialized Context Canvas HTML`,
          );
        }
        continue;
      }

      const html = searchable;
      const inspection = inspectPublicReferenceHtml(
        html,
        safePath,
        iframeCarrierPolicies,
      );
      htmlFiles.push({ path, safePath, inspection, source: html });
      occurrenceCount += inspection.occurrenceCount;
      anchorCount += inspection.anchorCount;
      iframeCount += inspection.iframeCount;
      jsonLdCount += inspection.jsonLdCount;
      for (const key of inspection.keys) keys.add(key);
    }
  }

  try {
    await visit(sourceRoot);
  } catch (error) {
    if (
      error instanceof PublicReferenceContractError ||
      error instanceof PublicReferenceOperationalError
    ) {
      throw error;
    }
    throw new PublicReferenceOperationalError(
      "PUBLIC_REFERENCE_SOURCE_READ",
      "the authored public-reference source could not be inventoried",
      { cause: error },
    );
  }

  return {
    files,
    htmlFiles,
    sitemapFiles,
    scriptFiles,
    keys,
    occurrenceCount,
    anchorCount,
    iframeCount,
    jsonLdCount,
  };
}

function relevantKeyAssignments(source) {
  const assignments = new Map();
  const duplicates = new Set();

  for (const line of source.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line);
    if (!match || !match[1].startsWith("PUBLIC_URL_")) continue;
    const key = match[1];
    if (assignments.has(key)) duplicates.add(key);
    assignments.set(key, true);
  }

  return { assignments: new Set(assignments.keys()), duplicates };
}

function validateDestination(key, value) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_VALUE_MISSING",
      key.startsWith(PUBLIC_EXTERNAL_NAMESPACE)
        ? `${key} needs an approved destination in the tracked external binding`
        : `${key} needs an approved destination in .env.public or the process environment`,
    );
  }
  if (/[\x00-\x1F\x7F]/.test(value)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_VALUE_CONTROL_CHARACTER",
      `${key} contains a control character`,
    );
  }
  if (value.trim() !== value) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_VALUE_WHITESPACE",
      `${key} must not contain leading or trailing whitespace`,
    );
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_VALUE_URL",
      `${key} must be an absolute HTTPS URL`,
    );
  }
  if (url.protocol !== "https:") {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_VALUE_PROTOCOL",
      `${key} must use HTTPS`,
    );
  }
  if (url.username !== "" || url.password !== "") {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_VALUE_CREDENTIAL",
      `${key} must not contain an embedded username or password`,
    );
  }
  const parameterNames = [
    ...url.searchParams.keys(),
    ...url.hash
      .slice(1)
      .split(/[?&;]/)
      .filter((part) => part.includes("="))
      .map((part) => part.slice(0, part.indexOf("="))),
  ];
  for (const parameterName of parameterNames) {
    let decodedName = parameterName;
    try {
      decodedName = decodeURIComponent(parameterName.replaceAll("+", " "));
    } catch {
      // URL parsing already established a valid destination. An undecodable
      // parameter name remains outside the recognized credential-name set.
    }
    const normalizedName = decodedName.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (
      CREDENTIAL_PARAMETER_NAMES.has(normalizedName) ||
      /^(?:awsaccesskeyid|googleaccessid|xamz(?:credential|securitytoken|signature)|xgoog(?:credential|signature))$/.test(
        normalizedName,
      )
    ) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_VALUE_CREDENTIAL",
        `${key} must not contain a credential-bearing query or fragment parameter`,
      );
    }
  }
  return url.href;
}

function validateIframeDestination(key, value) {
  const normalized = validateDestination(key, value);
  const url = new URL(normalized);
  const authority = /^https:\/\/([^/?#]+)/i.exec(value)?.[1] ?? "";

  if (url.hostname !== "iframes.vik.guru") {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_HOST",
      `${key} must use the approved iframes.vik.guru host`,
    );
  }
  if (authority.includes(":")) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_PORT",
      `${key} must use the host's standard HTTPS port without an explicit port`,
    );
  }
  if (value.includes("?") || value.includes("#")) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_ROUTE",
      `${key} must use a path-only hosted iframe destination`,
    );
  }
  if (normalized !== value) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_ROUTE",
      `${key} must use an already-normalized hosted iframe destination`,
    );
  }

  const pathSegments = url.pathname.slice(1, -1).split("/");
  const hasVersionedRoute =
    url.pathname.endsWith("/") &&
    pathSegments[0] === "v1" &&
    pathSegments.length === 3 &&
    /^[a-z0-9]+$/.test(pathSegments[1]) &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pathSegments[2]);
  if (!hasVersionedRoute) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_ROUTE",
      `${key} must use one normalized /v1/{family}/{route}/ destination with a trailing slash`,
    );
  }

  const expectedKey = `${PUBLIC_IFRAME_NAMESPACE}${pathSegments
    .slice(1)
    .map((segment) => segment.replaceAll("-", "_").toUpperCase())
    .join("_")}`;
  if (key !== expectedKey) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_KEY_MISMATCH",
      `${key} does not match its configured hosted iframe route`,
    );
  }
  return normalized;
}

export async function resolvePublicReferenceDestinations(
  keys,
  {
    configPath = PUBLIC_REFERENCE_CONFIG,
    environment = process.env,
    configurationSource,
    registryDestinations,
    routeDestinations,
    externalDestinations,
  } = {},
) {
  if (
    registryDestinations !== undefined &&
    !isRegistryReferenceDestinationAuthority(registryDestinations)
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_REGISTRY_BINDING",
      "the reviewed Registry destinations must use the immutable authority returned by the Registry binding contract",
    );
  }
  if (
    routeDestinations !== undefined &&
    !isPublicRouteReferenceDestinationAuthority(routeDestinations)
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_ROUTE_BINDING",
      "typed public routes must use the immutable authority returned by the route binding contract",
    );
  }
  if (externalDestinations !== undefined && !isExternalReferenceDestinationAuthority(externalDestinations)) {
    throw new PublicReferenceContractError("PUBLIC_REFERENCE_EXTERNAL_BINDING",
      "external references require the immutable authority returned by their binding contract");
  }
  if (configurationSource !== undefined && typeof configurationSource !== "string") {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_CONFIG_SOURCE",
      "the supplied public-reference configuration source must be text",
    );
  }
  let fileSource = configurationSource ?? "";
  if (configurationSource === undefined) {
    try {
      fileSource = await readFile(configPath, "utf8");
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw new PublicReferenceOperationalError(
          "PUBLIC_REFERENCE_CONFIG_READ",
          "the public-reference configuration could not be read",
          { cause: error },
        );
      }
    }
  }

  const assignmentInfo = relevantKeyAssignments(fileSource);
  if (assignmentInfo.duplicates.size > 0) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_CONFIG_DUPLICATE",
      `the configuration assigns ${[...assignmentInfo.duplicates].sort().join(", ")} more than once`,
    );
  }

  let fileValues = {};
  try {
    fileValues = fileSource === "" ? {} : parseEnv(fileSource);
  } catch {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_CONFIG_SYNTAX",
      "the public-reference configuration is not valid environment-file syntax",
    );
  }

  const unsupportedAssignments = [...assignmentInfo.assignments]
    .filter(
      (key) =>
        key !== PUBLIC_AUTHOR_PROFILE_KEY &&
        !PUBLIC_REFERENCE_NAMESPACES.some((namespace) =>
          key.startsWith(namespace),
        ),
    )
    .sort();
  if (unsupportedAssignments.length > 0) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_CONFIG_NAMESPACE",
      `the configuration includes unsupported public-reference settings: ${unsupportedAssignments.join(", ")}`,
    );
  }

  if (registryDestinations !== undefined) {
    const registryOverrides = new Set(
      [...assignmentInfo.assignments, ...Object.keys(environment)]
        .filter((key) => key.startsWith(PUBLIC_REFERENCE_NAMESPACE)),
    );
    if (registryOverrides.size > 0) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_REGISTRY_OVERRIDE",
        `the tracked Registry binding owns ${[...registryOverrides].sort().join(", ")}; remove these settings from the external receiver`,
      );
    }
  }

  if (routeDestinations !== undefined) {
    const routeOverrides = new Set(
      [...assignmentInfo.assignments, ...Object.keys(environment)]
        .filter((key) => usesTrackedRouteAuthority(key)),
    );
    if (routeOverrides.size > 0) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_ROUTE_OVERRIDE",
        `the tracked route binding owns ${[...routeOverrides].sort().join(", ")}; remove these settings from the external receiver`,
      );
    }
  }

  const resolved = new Map();
  if (externalDestinations !== undefined &&
      [...assignmentInfo.assignments, ...Object.keys(environment)]
        .some((key) => key.startsWith(PUBLIC_EXTERNAL_NAMESPACE))) {
    throw new PublicReferenceContractError("PUBLIC_REFERENCE_EXTERNAL_OVERRIDE",
      "the tracked external binding owns its destinations; update that binding instead of build settings");
  }
  for (const key of [...keys].sort()) {
    const usesRegistryBinding =
      registryDestinations !== undefined &&
      key.startsWith(PUBLIC_REFERENCE_NAMESPACE);
    const usesRouteBinding =
      routeDestinations !== undefined &&
      usesTrackedRouteAuthority(key);
    const processValue = Object.hasOwn(environment, key) ? environment[key] : undefined;
    const value = usesRegistryBinding
      ? registryDestinations.get(key)
      : usesRouteBinding
        ? routeDestinations.get(key)
      : externalDestinations !== undefined && key.startsWith(PUBLIC_EXTERNAL_NAMESPACE)
        ? externalDestinations.get(key)
      : processValue === undefined
        ? fileValues[key]
        : processValue;
    resolved.set(
      key,
      key.startsWith(PUBLIC_IFRAME_NAMESPACE) && !usesRouteBinding
        ? validateIframeDestination(key, value)
        : validateDestination(key, value),
    );
  }
  return resolved;
}

function escapeHtmlAttribute(value, quote) {
  let escaped = value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  if (quote === '"') escaped = escaped.replaceAll('"', "&quot;");
  if (quote === "'") escaped = escaped.replaceAll("'", "&#39;");
  return escaped;
}

function jsonStringForHtml(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003C");
}

function jsonStringForJavaScript(value) {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003C")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

function replaceHtmlAttribute(tag, name, value) {
  const pattern = new RegExp(
    `(\\s${name}\\s*=\\s*)(["'])([\\s\\S]*?)\\2`,
    "i",
  );
  return tag.replace(pattern, (_carrier, prefix, quote) =>
    `${prefix}${quote}${escapeHtmlAttribute(value, quote)}${quote}`,
  );
}

export function materializePublicReferenceHtml(
  html,
  destinations,
  safePath = "Context Canvas HTML",
  iframeCarrierPolicies = null,
  routeDestinations = null,
  externalDestinations = null,
) {
  const expected = inspectPublicReferenceHtml(
    html,
    safePath,
    iframeCarrierPolicies,
    routeDestinations,
    externalDestinations,
  );
  let anchorCount = 0;
  let iframeCount = 0;
  let metadataCount = 0;
  let jsonLdCount = 0;
  let externalAttributeCount = 0;

  let materialized = html.replace(/<a\b[^>]*>/gi, (tag) =>
    tag.replace(
      /(\shref\s*=\s*)(["'])\{\{(PUBLIC_URL_(?:REGISTRY|PAGE|ASSET|SCHEMA|SKILL|IFRAME|EXTERNAL)_[A-Z0-9_]+)\}\}\2/i,
      (carrier, prefix, quote, key) => {
        const value = destinations.get(key);
        if (value === undefined) {
          throw new PublicReferenceContractError(
            "PUBLIC_REFERENCE_VALUE_MISSING",
            `${key} needs an approved destination before ${safePath} can materialize`,
          );
        }
        anchorCount += 1;
        return `${prefix}${quote}${escapeHtmlAttribute(value, quote)}${quote}`;
      },
    ),
  );

  materialized = materialized.replace(/<(link|source|track|video)\b[^>]*>/gi, (tag) => {
    for (const carrier of externalAttributeCarriers(tag)) {
      const value = destinations.get(carrier.key);
      if (value === undefined) {
        throw new PublicReferenceContractError("PUBLIC_REFERENCE_VALUE_MISSING",
          `${carrier.key} needs an approved destination before ${safePath} can materialize`);
      }
      externalAttributeCount += 1;
      tag = replaceHtmlAttribute(tag, carrier.attribute, value);
    }
    return tag;
  });

  materialized = materialized.replace(
    /<(link|meta)\b[^>]*>/gi,
    (tag, rawTagName) => {
      const tagName = rawTagName.toLowerCase();
      const carrierName = tagName === "link" ? "href" : "content";
      const matches = attributeMatches(tag, carrierName);
      if (matches.length === 0) return tag;
      const token = /^\{\{(PUBLIC_URL_(?:PAGE|ASSET)_[A-Z0-9_]+)\}\}$/.exec(
        matches[0][2],
      );
      if (token === null) return tag;
      const value = destinations.get(token[1]);
      if (value === undefined) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_VALUE_MISSING",
          `${token[1]} needs an approved destination before ${safePath} can materialize`,
        );
      }
      metadataCount += 1;
      return replaceHtmlAttribute(tag, carrierName, value);
    },
  );

  materialized = materialized.replace(
    /<(iframe|a)\b[^>]*>/gi,
    (tag, rawTagName) => {
      const tagName = rawTagName.toLowerCase();
      const publicName =
        tagName === "iframe" ? "data-public-src" : "data-public-href";
      const localName = tagName === "iframe" ? "src" : "href";
      const publicMatches = attributeMatches(tag, publicName);
      if (publicMatches.length === 0) return tag;

      const token = /^\{\{(PUBLIC_URL_IFRAME_[A-Z0-9_]+)\}\}$/.exec(
        publicMatches[0][2],
      );
      const key = token?.[1];
      const value = key === undefined ? undefined : destinations.get(key);
      if (value === undefined) {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_VALUE_MISSING",
          `${key ?? PUBLIC_IFRAME_NAMESPACE} needs an approved destination before ${safePath} can materialize`,
        );
      }

      if (tagName === "iframe") iframeCount += 1;
      else anchorCount += 1;
      const materializedCarrier = replaceHtmlAttribute(tag, publicName, value);
      if (tagName === "a") {
        // The hosted route belongs to the embedded view. The adjacent full-view
        // link deliberately keeps its Context Canvas prototype fallback so a
        // visitor can open the base artifact rather than a second hosted copy.
        return materializedCarrier;
      }
      return replaceHtmlAttribute(materializedCarrier, localName, value);
    },
  );

  materialized = materialized.replace(
    /(<script\b[^>]*\btype\s*=\s*(["'])application\/ld\+json\2[^>]*>)([\s\S]*?)(<\/script>)/gi,
    (script, open, _quote, body, close) => {
      if (!body.includes("PUBLIC_URL")) return script;
      const transformed = body.replace(
        /"\{\{(PUBLIC_URL_(?:REGISTRY|IFRAME|PAGE|ASSET|SCHEMA|SKILL|EXTERNAL)_[A-Z0-9_]+)\}\}"/g,
        (carrier, key) => {
          const value = destinations.get(key);
          if (value === undefined) {
            throw new PublicReferenceContractError(
              "PUBLIC_REFERENCE_VALUE_MISSING",
              `${key} needs an approved destination before ${safePath} can materialize`,
            );
          }
          jsonLdCount += 1;
          return jsonStringForHtml(value);
        },
      );
      try {
        JSON.parse(transformed);
      } catch {
        throw new PublicReferenceContractError(
          "PUBLIC_REFERENCE_JSON_OUTPUT",
          `${safePath} produced JSON-LD that does not parse`,
        );
      }
      return `${open}${transformed}${close}`;
    },
  );

  if (materialized.includes("{{PUBLIC_URL")) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_UNRESOLVED",
      `${safePath} contains an unresolved public-reference token after materialization`,
    );
  }
  if (
    anchorCount !== expected.anchorCount ||
    iframeCount !== expected.iframeCount ||
    metadataCount !== expected.metadataCount ||
    externalAttributeCount !== expected.externalAttributeCount ||
    jsonLdCount !== expected.jsonLdCount
  ) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_CARRIER_COUNT",
      `${safePath} did not materialize every accepted anchor, iframe, and JSON-LD carrier`,
    );
  }

  return materialized;
}

export function materializeSharedFooterScript(
  source,
  destinations,
  safePath = PUBLIC_FOOTER_SCRIPT_PATH,
  externalAuthority = null,
) {
  const expected = inspectSharedFooterScript(source, safePath);
  if (expected.occurrenceCount === 0) return source;

  const materialized = source.replace(
    /(["'])\{\{(PUBLIC_URL_[A-Z0-9_]+)\}\}\1/g,
    (_, quote, key) => {
      assertExternalCarrier(externalAuthority, key, "anchor", safePath);
      const value = destinations.get(key);
      if (value === undefined) {
        throw new PublicReferenceContractError("PUBLIC_REFERENCE_VALUE_MISSING",
          `${key} needs an approved destination before ${safePath} can materialize`);
      }
      return jsonStringForJavaScript(value);
    },
  );
  if (/\{\{PUBLIC_URL_[A-Z0-9_]+\}\}/.test(materialized)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_UNRESOLVED",
      `${safePath} contains an unresolved public-reference token after materialization`,
    );
  }
  return materialized;
}

// Callers with the original profile-only carrier use the same scoped materializer.
export {
  inspectSharedFooterScript as inspectProfessionalProfileScript,
  materializeSharedFooterScript as materializeProfessionalProfileScript,
};

async function readOutputMarker(outputRoot) {
  let marker;
  try {
    marker = JSON.parse(await readFile(join(outputRoot, OUTPUT_MARKER), "utf8"));
  } catch {
    return false;
  }
  return (
    marker?.format === OUTPUT_FORMAT &&
    marker?.builder === "tools/materialize-public-references.mjs"
  );
}

async function publishGeneration(
  stagedOutput,
  outputRoot,
  stagingRoot,
  renamePath = rename,
) {
  const current = await lstatIfPresent(outputRoot);
  if (current) {
    if (
      !current.isDirectory() ||
      current.isSymbolicLink() ||
      !(await readOutputMarker(outputRoot))
    ) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_OUTPUT_OWNERSHIP",
        "the existing generated-output path is not owned by this materializer",
      );
    }
  }

  const previous = join(stagingRoot, "previous-generation");
  let previousMoved = false;
  if (current) {
    await renamePath(outputRoot, previous);
    previousMoved = true;
  }

  try {
    await renamePath(stagedOutput, outputRoot);
  } catch (error) {
    if (previousMoved) {
      try {
        await renamePath(previous, outputRoot);
      } catch (restoreError) {
        const recoveryError = new PublicReferenceOperationalError(
          "PUBLIC_REFERENCE_OUTPUT_RESTORE",
          "the prior generated artifact could not be restored automatically; keep the ignored .public-references-* recovery directory until it is recovered",
          { cause: restoreError },
        );
        recoveryError.preserveStaging = true;
        throw recoveryError;
      }
    }
    throw new PublicReferenceOperationalError(
      "PUBLIC_REFERENCE_OUTPUT_PUBLISH",
      "the validated public-reference generation could not be published",
      { cause: error },
    );
  }

  if (previousMoved) {
    await rm(previous, { recursive: true, force: true });
  }
}

async function loadIframeRouteProfiles(manifestPath) {
  if (manifestPath === null) return null;

  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_IFRAME_POLICY_MANIFEST",
        "the iframe route manifest must contain valid JSON",
      );
    }
    throw new PublicReferenceOperationalError(
      "PUBLIC_REFERENCE_IFRAME_POLICY_MANIFEST_READ",
      "the iframe route manifest could not be read",
      { cause: error },
    );
  }

  const fail = (message) => {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_IFRAME_POLICY_MANIFEST",
      message,
    );
  };
  if (
    manifest === null ||
    typeof manifest !== "object" ||
    Array.isArray(manifest) ||
    manifest.host !== "iframes.vik.guru" ||
    manifest.carrier_contract?.sandbox_posture !== "exact_per_route_allowlist" ||
    manifest.carrier_contract?.permissions_policy_posture !== "exact_per_route_allowlist" ||
    !Array.isArray(manifest.routes)
  ) {
    fail("the iframe route manifest needs its expected host, exact carrier postures, and routes");
  }

  const profiles = new Map();
  for (const route of manifest.routes) {
    const policy = route?.carrier_policy;
    const ownsContextCanvasSource =
      route?.kind === "supplemental_instrument" &&
      route?.source_root === PUBLIC_IFRAME_CONTEXT_CANVAS_SOURCE_ROOT;
    const ownsCorePackSource =
      ["hub", "prototype"].includes(route?.kind) &&
      route?.source_root === undefined;
    if (
      typeof route?.source_file !== "string" ||
      basename(route.source_file) !== route.source_file ||
      (!ownsCorePackSource && !ownsContextCanvasSource) ||
      typeof route?.public_alias !== "string" ||
      !Array.isArray(policy?.sandbox_tokens) ||
      !Array.isArray(policy?.permissions_policy) ||
      policy.sandbox_tokens.some((value) => typeof value !== "string") ||
      policy.permissions_policy.some((value) => typeof value !== "string")
    ) {
      fail("each iframe route needs a regular source name, public alias, and carrier policy arrays");
    }

    let routeUrl;
    try {
      routeUrl = new URL(route.public_alias, `https://${manifest.host}`);
    } catch {
      fail("each iframe route alias must form a URL on the declared host");
    }
    if (
      routeUrl.origin !== `https://${manifest.host}` ||
      routeUrl.pathname !== route.public_alias ||
      routeUrl.search !== "" ||
      routeUrl.hash !== "" ||
      !route.public_alias.startsWith("/v1/") ||
      !route.public_alias.endsWith("/") ||
      profiles.has(routeUrl.href)
    ) {
      fail("each iframe route alias must be unique, normalized, versioned, and host-local");
    }
    const localFallback = ownsContextCanvasSource
      ? `context-canvas/${route.source_file}`
      : `${PUBLIC_IFRAME_LOCAL_ROOT}/${route.source_file}`;
    profiles.set(routeUrl.href, {
      localFallback,
      sandboxTokens: [...policy.sandbox_tokens],
      allowFeatures: [...policy.permissions_policy],
    });
  }
  return profiles;
}

function carrierPoliciesForDestinations(destinations, routeProfiles) {
  if (routeProfiles === null) return null;
  const policies = new Map();
  for (const [key, destination] of destinations) {
    if (!key.startsWith(PUBLIC_IFRAME_NAMESPACE)) continue;
    const profile = routeProfiles.get(destination);
    // JSON-LD may identify a manifest-owned instrument without embedding it.
    // A visible iframe carrier still asks assertHostedIframePolicy for an
    // exact entry, so a missing profile remains a material failure at use.
    if (profile === undefined) continue;
    policies.set(key, profile);
  }
  return policies;
}

export async function inspectPublicReferenceSource({
  sourceRoot = PUBLIC_REFERENCE_SOURCE,
  htmlRoot = join(sourceRoot, "context-canvas"),
} = {}) {
  return inventoryTree(resolve(sourceRoot), resolve(htmlRoot));
}

export async function materializePublicReferences({
  sourceRoot = PUBLIC_REFERENCE_SOURCE,
  htmlRoot = join(sourceRoot, "context-canvas"),
  outputRoot = PUBLIC_REFERENCE_OUTPUT,
  configPath = PUBLIC_REFERENCE_CONFIG,
  environment = process.env,
  outputBoundaryRoot = REPOSITORY_ROOT,
  publishRename = rename,
  iframeRouteManifestPath,
} = {}) {
  const source = resolve(sourceRoot);
  const html = resolve(htmlRoot);
  const output = resolve(outputRoot);
  const config = resolve(configPath);
  const carrierManifest = iframeRouteManifestPath ?? (
    source === resolve(PUBLIC_REFERENCE_SOURCE)
      ? PUBLIC_IFRAME_ROUTE_MANIFEST
      : null
  );
  assertSeparateTrees(source, output);
  if (!isPublicReferencePathWithin(source, html)) {
    throw new PublicReferenceContractError(
      "PUBLIC_REFERENCE_HTML_SCOPE",
      "the authored HTML root must be inside the copied source tree",
    );
  }

  const outputParent = await prepareOutputParent(outputBoundaryRoot, output);
  const stagingRoot = await mkdtemp(join(outputParent, ".public-references-"));
  const stagedOutput = join(stagingRoot, "generation");
  let preserveStaging = false;
  let inventory;
  let registryReference = null;
  let routeReference = null;
  let externalReference = null;

  try {
    await cp(source, stagedOutput, {
      recursive: true,
      force: false,
      errorOnExist: true,
      dereference: false,
      preserveTimestamps: true,
    });

    const stagedHtmlRoot = join(stagedOutput, relative(source, html));
    inventory = await inventoryTree(stagedOutput, stagedHtmlRoot);
    const usesRepositoryRegistryBinding = source === resolve(PUBLIC_REFERENCE_SOURCE);
    if (usesRepositoryRegistryBinding) {
      const registryKeys = [...inventory.keys]
        .filter((key) => key.startsWith(PUBLIC_REFERENCE_NAMESPACE))
        .sort();
      registryReference = await loadRegistryReferenceBinding({
        path: DEFAULT_REGISTRY_REFERENCE_BINDING_PATH,
        requiredKeys: registryKeys,
      });
      const routeKeys = [...inventory.keys]
        .filter((key) => usesTrackedRouteAuthority(key))
        .sort();
      routeReference = await loadPublicRouteReferenceBinding({
        path: DEFAULT_PUBLIC_ROUTE_REFERENCE_BINDING_PATH,
        requiredKeys: routeKeys,
      });
      externalReference = await loadExternalReferenceBinding({
        path: DEFAULT_EXTERNAL_REFERENCE_BINDING_PATH,
        requiredKeys: [...inventory.keys].filter((key) => key.startsWith(PUBLIC_EXTERNAL_NAMESPACE)),
      });
    }
    const destinations = await resolvePublicReferenceDestinations(
      inventory.keys,
      {
        configPath: config,
        environment,
        registryDestinations: registryReference?.destinations,
        routeDestinations: routeReference?.destinations,
        externalDestinations: externalReference?.destinations,
      },
    );
    const routeProfiles = await loadIframeRouteProfiles(
      carrierManifest,
    );
    const iframeCarrierPolicies = carrierPoliciesForDestinations(
      destinations,
      routeProfiles,
    );

    for (const record of inventory.htmlFiles) {
      if (record.inspection.occurrenceCount === 0) continue;
      const materialized = materializePublicReferenceHtml(
        record.source,
        destinations,
        record.safePath,
        iframeCarrierPolicies,
        routeReference?.destinations ?? null,
        externalReference?.destinations ?? null,
      );
      await writeFile(join(stagedOutput, record.safePath), materialized, "utf8");
    }

    for (const record of inventory.scriptFiles) {
      if (record.inspection.occurrenceCount === 0) continue;
      const materialized = materializeSharedFooterScript(
        record.source,
        destinations,
        record.safePath,
        externalReference?.destinations ?? null,
      );
      await writeFile(join(stagedOutput, record.safePath), materialized, "utf8");
    }

    for (const record of inventory.sitemapFiles) {
      if (record.inspection.occurrenceCount === 0) continue;
      const materialized = materializePublicReferenceSitemap(
        record.source,
        destinations,
        record.safePath,
        routeReference?.destinations ?? null,
      );
      await writeFile(join(stagedOutput, record.safePath), materialized, "utf8");
    }

    await writeFile(
      join(stagedOutput, OUTPUT_MARKER),
      `${JSON.stringify(
        {
          format: OUTPUT_FORMAT,
          builder: "tools/materialize-public-references.mjs",
          source: "context-canvas-project-surface",
          ...(registryReference === null
            ? {}
            : {
                registry_reference: {
                  binding_path:
                    "deployment/public-references/context-canvas-registry-bindings.v1.json",
                  ...registryReference.receipt,
                },
              }),
          ...(routeReference === null
            ? {}
            : {
                route_reference: {
                  binding_path:
                    "deployment/public-references/context-canvas-route-bindings.v1.json",
                  ...routeReference.receipt,
                },
              }),
          ...(externalReference === null ? {} : {
            external_reference: {
              binding_path: "deployment/public-references/context-canvas-external-bindings.v1.json",
              ...externalReference.receipt,
            },
          }),
        },
        null,
        2,
      )}\n`,
      "utf8",
    );

    await publishGeneration(stagedOutput, output, stagingRoot, publishRename);
  } catch (error) {
    preserveStaging = error?.preserveStaging === true;
    if (error instanceof RegistryReferenceContractError) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_REGISTRY_BINDING",
        error.message,
      );
    }
    if (error instanceof PublicRouteReferenceContractError) {
      throw new PublicReferenceContractError(
        "PUBLIC_REFERENCE_ROUTE_BINDING",
        error.message,
      );
    }
    if (error instanceof ExternalReferenceContractError) {
      throw new PublicReferenceContractError("PUBLIC_REFERENCE_EXTERNAL_BINDING", error.message);
    }
    if (
      error instanceof PublicReferenceContractError ||
      error instanceof PublicReferenceOperationalError
    ) {
      throw error;
    }
    throw new PublicReferenceOperationalError(
      "PUBLIC_REFERENCE_BUILD_IO",
      "the generated public-reference artifact could not be completed",
      { cause: error },
    );
  } finally {
    if (!preserveStaging) {
      await rm(stagingRoot, { recursive: true, force: true }).catch(() => {});
    }
  }

  return {
    sourceFileCount: inventory.files.length,
    htmlFileCount: inventory.htmlFiles.length,
    scriptFileCount: inventory.scriptFiles.length,
    sitemapFileCount: inventory.sitemapFiles.length,
    affectedHtmlFileCount: inventory.htmlFiles.filter(
      (record) => record.inspection.occurrenceCount > 0,
    ).length,
    affectedScriptFileCount: inventory.scriptFiles.filter(
      (record) => record.inspection.occurrenceCount > 0,
    ).length,
    affectedSitemapFileCount: inventory.sitemapFiles.filter(
      (record) => record.inspection.occurrenceCount > 0,
    ).length,
    affectedSourceFileCount: [
      ...inventory.htmlFiles,
      ...inventory.sitemapFiles,
      ...inventory.scriptFiles,
    ].filter((record) => record.inspection.occurrenceCount > 0).length,
    keyCount: inventory.keys.size,
    occurrenceCount: inventory.occurrenceCount,
    anchorCount: inventory.anchorCount,
    iframeCount: inventory.iframeCount,
    jsonLdCount: inventory.jsonLdCount,
    keys: [...inventory.keys].sort(),
    registryReference: registryReference?.receipt ?? null,
    routeReference: routeReference?.receipt ?? null,
    externalReference: externalReference?.receipt ?? null,
  };
}

function printHelp() {
  console.log(`Materialize approved Context Canvas public references.

Usage:
  node tools/materialize-public-references.mjs

Inputs:
  deployment/public-references/context-canvas-registry-bindings.v1.json
                              tracked reviewed Registry destinations
  deployment/public-references/context-canvas-route-bindings.v1.json
                              tracked page, asset, iframe, schema, and skill routes
  deployment/cpanel/primary-route-manifest.json
  deployment/cpanel/production-projection.config.json
  iframe-route-families/canvas/public-iframe-route-manifest-v1.json
  core-architectures-chimeric-prototype-current-pack-v0.1/public-iframe-route-manifest-v1.json
  cloudflare/schemas-worker/public/publication-manifest.json
  .agents/skills/publication-selection.json
                              source authorities checked by the route binding
  .env.public                 optional ignored file for the profile route
  PUBLIC_URL_AUTHOR_PROFESSIONAL_PROFILE
                              approved professional-profile destination

Output:
  .public-reference-build/context-canvas-project-surface

The command has fixed repository-local source and output roots. Tracked bindings
own Registry and repository-published destinations; .env.public may supply only
the professional-profile route. The command keeps configured destination values
out of terminal output.`);
}

async function main(arguments_) {
  if (arguments_.includes("--help") || arguments_.includes("-h")) {
    printHelp();
    return;
  }
  if (arguments_.length > 0) {
    throw new PublicReferenceOperationalError(
      "PUBLIC_REFERENCE_ARGUMENT",
      "this command accepts no arguments; use --help for the fixed build contract",
    );
  }

  const result = await materializePublicReferences();
  console.log(
    `Materialized ${result.occurrenceCount} public-reference carriers across ${result.affectedSourceFileCount} Context Canvas source files using ${result.keyCount} semantic keys.`,
  );
  console.log(
    "Generated artifact: .public-reference-build/context-canvas-project-surface",
  );
}

if (isDirectExecution(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    if (error instanceof PublicReferenceContractError) {
      console.error(error.message);
      process.exitCode = 1;
      return;
    }
    if (error instanceof PublicReferenceOperationalError) {
      console.error(error.message);
      process.exitCode = 2;
      return;
    }
    console.error(
      "PUBLIC_REFERENCE_UNEXPECTED: the public-reference build ended unexpectedly",
    );
    process.exitCode = 2;
  });
}
