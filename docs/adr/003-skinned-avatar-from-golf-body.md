# ADR-003: The avatar is a skinned mesh baked from the golf repo's woman, dressed in the old suit
Date: 2026-12-31   Status: draft

## Context
`public/models/office-woman.glb` was rigid parts hung on named joint
empties, built in code by `scripts/build-avatar.mjs` (ADR-002). The golf
repo's cart driver started from this avatar and grew a better face, hair
and body, skinned to bones with the same names, rest poses and units (feet,
facing -Z). Its build code is `~/repo/golf/src/scene/woman.ts`, 1,968 lines
tied to the golf outfit.

## Decision
1. Ship a skinned mesh. `src/lib/avatar.ts` still drives the bones by name
   (Hips, Spine, Neck, Head, Shoulder/Elbow/Hand, Ankle, Finger_*). It now
   also hides any mesh flagged `userData.head` from the first-person camera,
   since skinned meshes are not under the Neck node, and skips forced flat
   shading for `SkinnedMesh`.
2. `pnpm dress:avatar` (`scripts/dress-avatar.mjs`) bakes it from two
   inputs: `golf-woman.glb` (`pnpm export:woman` in the golf repo) and
   `office-woman-suit.glb` (the old `pnpm build:avatar` output). It drops the
   golf clothes and bare feet, puts the suit parts back on same-named bones,
   trims skin hidden under the sleeves and jacket panels, splits neck-up
   triangles into flagged meshes, caps the neck with a skin disc, then runs
   `pnpm dlx @gltf-transform/cli@4 optimize --compress meshopt`. drei's
   `useGLTF` decodes meshopt by default.

## Consequences
+ One face and body across both games, with no runtime cost to build it and
  no port of 1,968 lines of golf code.
- 586 KB shipped, up from 246,796 bytes (241 KB). Uncompressed bake: 10.1 MB.
  Skinning costs more per frame than rigid parts.
- The bake depends on a file exported from another repo, plus the suit
  file. Both are committed in `scripts/avatar-src/`: the golf export
  gzipped (2.1 MB, lossless; meshopt's quantizing broke the bake) and the
  suit file as is (241 KB). `pnpm build:avatar` now writes the suit file
  there rather than the shipped model, so `pnpm dress:avatar` has to run
  after it.
- `@gltf-transform/cli@4` comes from `pnpm dlx`, not a pinned devDependency:
  any 4.x release can change the output, and the bake needs the network.
- Amends ADR-002 item 3: `build-avatar.mjs` now makes the suit source, not
  the shipped model, and the avatar body is smooth-shaded while the suit
  keeps its facets.

## Alternatives rejected
1. Port golf `woman.ts` and build her at load time: 1,968 lines tied to the
   golf outfit, and the build cost moves onto every page load.
2. Keep the rigid model and port only the face: the body (limbs, hair,
   proportions) was most of the upgrade.
3. Commit the 10.1 MB uncompressed file: 17x the compressed size for
   nothing a player sees.

## Pre-mortem
It is six months later and this decision was a mistake. Most likely reason:
the two repos drifted. The golf woman gets a rename (a bone, a mesh like
`Body_skin` or `Skirt_skirt`, the `Woman`/`OfficeWoman` nodes) and the
dress script throws, or worse runs and silently drops the wrong layer.
Meanwhile the committed .glb hides the problem until someone needs a re-bake
and finds the inputs were never tracked. A rigid model built in this repo
had none of that coupling.
Early warning sign to watch for: `pnpm dress:avatar` failing, or a fresh
bake differing from the committed .glb, after a golf-repo change that never
touched this repo.
