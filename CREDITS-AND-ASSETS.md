# WILDRIFT FRONTIER Final Edition — third-party model credits and licences

## Free-use rule

This release uses only sources intended to be available at no monetary cost under **CC0 1.0 Universal** or **CC BY 4.0**. Do not add a model to a public/commercial build unless its individual asset record confirms a compatible licence. A model being downloadable for free does not automatically make it redistributable or commercially usable.

## CC BY 4.0 collection credit

The Vinish model collections referenced by the project are published under Creative Commons Attribution 4.0 according to the collection's published asset guidance. Keep this credit with redistributed builds:

**3D models by vinish.dev — https://vinish.dev/free-3d-models/ — CC BY 4.0.**

If an individual model is modified, note the modification in the release credits. Before commercial release, check the current collection page and any per-model notes again.

## CC0 sources

- **3DAssets.dev:** https://3dassets.dev/ — the provider documents its published model catalogue as CC0 1.0 Universal. Anonymous read-only search is available through `https://3dassets.dev/api/v1/assets`; an individual asset detail record contains its canonical `cdnUrl`, licence and usage details. The runtime resolver checks an exact title, fetches the full detail record if needed, verifies CC0 and only then accepts the GLB URL.
- **Gobkit:** https://gobkit.com/freebies — the public free-model API lists CC0 models at `https://gobkit.com/api/free`. It also provides pack metadata and animation clip information. The resolver uses the model URL from the API verbatim, checks that the title matches the requested species and verifies the CC0 label.

These catalogues are queried at runtime. The project does not scrape or guess arbitrary asset URLs, and it does not label a related species as an exact match. A dynamic catalogue result is still a remote dependency and can disappear; check its live asset record before a commercial release.

## Model registry snapshot

For animals, there are 182 roster entries and 364 male/female slots. The current static registry reports:

- 57 species exact for both sexes.
- 58 exact male slots and 57 exact female slots.
- 125 species with at least one related-species fallback.
- 80 unique source URLs.

Some species are exact for only one sex, and may share a mesh across sexes where a source pack does not provide a second model. The `accuracy`, `maleAccuracy` and `femaleAccuracy` fields in `public/src/data/animal-models.js` and `data/model-manifest.json` are the source of truth. Family matches remain visibly marked in the Wildlife Index.

At run time, the game looks for exact CC0 animal models in 3DAssets.dev and Gobkit. This can improve coverage when the catalogues have a verified exact-title source. It does not mean every one of the 182 species has a unique free model available today.

## Other registered model categories

The registry contains 20 player/NPC variants, 23 vegetation/tree/plant variants, 11 vehicles, 22 placeable and camp props, 8 additional world props, 7 weapon/optic references, 11 survival gear references and 15 future fish/aquatic references. These are model-source assignments, not a guarantee that every asset is a bespoke high-detail model or that every category is fully integrated into gameplay. Some objects are adapted models (such as the security-camera model used as a visible trail-camera housing and a guard-tower model used as an elevated blind). The aquatic models are registered for future use and are not yet live fish populations.

## Downloading and hosting

The GLB binaries are **not included inside this project ZIP**. They are streamed from remote model hosts and require internet access. This keeps the source project small, but a remote provider outage or deleted asset can prevent a model from loading. For a production release, download only assets whose licences expressly permit redistribution, bundle or host the files on storage you control, retain each creator's attribution/credits file, and test every GLB in the actual game.

The 3DAssets.dev catalogue describes its GLB requirements and recommends using the immutable `cdnUrl` returned by an asset detail request. Gobkit's API documentation specifies the exact model URLs and animation clip naming conventions; rigged copies should use skeleton-aware cloning (the game uses Three.js `SkeletonUtils.clone`).

## Source pages

### Animals
- https://vinish.dev/free-3d-models/animals
- https://vinish.dev/free-3d-models/wildlife
- https://vinish.dev/free-3d-models/deer-elk-and-moose
- https://vinish.dev/free-3d-models/safari-animals
- https://vinish.dev/free-3d-models/bears
- https://vinish.dev/free-3d-models/wolves-and-foxes
- https://vinish.dev/free-3d-models/birds
- https://vinish.dev/free-3d-models/eagles-hawks-and-owls
- https://vinish.dev/free-3d-models/australian-animals
- https://vinish.dev/free-3d-models/arctic-animals
- https://vinish.dev/free-3d-models/lizards-and-reptiles
- https://vinish.dev/free-3d-models/turtles-and-crocodiles
- https://vinish.dev/free-3d-models/farm-animals
- https://vinish.dev/free-3d-models/rabbits-mice-and-squirrels
- https://3dassets.dev/
- https://gobkit.com/freebies

### People, world, equipment and vehicles
- https://vinish.dev/free-3d-models/people
- https://vinish.dev/free-3d-models/casual-people
- https://vinish.dev/free-3d-models/trees
- https://vinish.dev/free-3d-models/conifers
- https://vinish.dev/free-3d-models/pickups-and-suvs
- https://vinish.dev/free-3d-models/offroad-4x4s
- https://vinish.dev/free-3d-models/quad-bikes-and-atvs
- https://vinish.dev/free-3d-models/motorcycles
- https://vinish.dev/free-3d-models/boats
- https://vinish.dev/free-3d-models/cottages-and-cabins
- https://vinish.dev/free-3d-models/camping
- https://vinish.dev/free-3d-models/survival-gear
- https://vinish.dev/free-3d-models/rifles
- https://vinish.dev/free-3d-models/ammo-scopes-and-attachments

## Important quality note

This project has a considerably expanded library of real remote GLB assets, but it is not a finished photorealistic AAA hunting game. The roster is larger than the exact model catalogue. Static posed meshes do not include skeletal locomotion, related-species meshes are not anatomically accurate for the named animal, and some equipment assets are approximations. Keep those limits visible in the public description until the missing dedicated models and full in-game asset QA are complete.
