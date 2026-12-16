import '../../../tools/node-runtime-admission.mjs';
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  assertAcceptedSkillSelection,
  verifyAcceptedPublication,
} from "../verify-accepted-publication.mjs";

const repositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
const publicRoot = fileURLToPath(new URL("../public/", import.meta.url));

test("the checked-in Worker is the exact accepted Pages and source closure", async () => {
  assert.deepEqual(await verifyAcceptedPublication({ repositoryRoot, publicRoot }), {
    publicationRevision: "10723160fd90293d52560270a34f79dc14930312",
    sourceRevision: "4e2afea7cdb1f1c3043c97e06f4e283568f9be23",
    releaseTag: "pages-v0.6.0",
    schemas: 33,
    publicReadySkills: 39,
    publicPossibleSkills: 8,
    files: 188,
    routes: 241,
    closureSha256: "41417998603e1217e2ee87a40e758dc7eeb36ec1cc82c87b78e9411cc975de41",
  });
});

test("accepted selection standing is checked independently of current source", () => {
  const selection = {
    skills: [
      { name: "ready-skill", publicationStanding: "public_ready", sourcePath: ".agents/skills/ready-skill/SKILL.md" },
      { name: "held-skill", publicationStanding: "public_possible", sourcePath: ".agents/skills/held-skill/SKILL.md" },
    ],
  };
  const catalog = { skills: [{ name: "ready-skill" }] };
  const inventory = ["skills/ready-skill/projection.json"];

  assert.deepEqual(assertAcceptedSkillSelection(selection, catalog, inventory), {
    ready: ["ready-skill"],
    possible: ["held-skill"],
  });
  assert.throws(
    () => assertAcceptedSkillSelection(selection, { skills: [{ name: "held-skill" }] }, inventory),
    /exactly the accepted source revision's public-ready skills/u,
  );
});

test("accepted verification detects a changed checked-in carrier byte", async (context) => {
  const temporaryRoot = await mkdtemp(join(tmpdir(), "accepted-schema-publication-"));
  context.after(() => rm(temporaryRoot, { recursive: true, force: true }));
  await cp(publicRoot, temporaryRoot, { recursive: true });
  const licensePath = join(temporaryRoot, "LICENSE");
  await writeFile(licensePath, Buffer.concat([await readFile(licensePath), Buffer.from("\nchanged\n")]));

  await assert.rejects(
    verifyAcceptedPublication({ repositoryRoot, publicRoot: temporaryRoot }),
    /LICENSE matches the accepted publication revision/u,
  );
});
