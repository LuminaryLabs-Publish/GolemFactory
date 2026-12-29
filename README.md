# Golem Factory · Second pass

A portrait real-time strategy campaign built for the ten-second jam theme. Mira traces her sister's signal through ten regions, using industrial golems to break the command of the Hollow King.

[Play Golem Factory](https://luminarylabs-publish.github.io/GolemFactory/) · [HTML5 ZIP](https://luminarylabs-publish.github.io/GolemFactory/downloads/Golem-Factory-HTML5.zip) · [Source ZIP](https://luminarylabs-publish.github.io/GolemFactory/downloads/Golem-Factory-Source.zip) · [SHA-256 checksums](https://luminarylabs-publish.github.io/GolemFactory/downloads/SHA256SUMS)

## Lane commands

Tap one of the three lane cards to pause and compare roles, damage counters and prices. Tap the desired type to commit that order and resume. Build edits the selected lane’s body and weapon. Two lanes may use different builds of the same core. Research remains shared per core. The selected lane spends first. Tap the battlefield to change priority without changing the recipe. Formation choices redistribute the production slots. Each slot uses its destination's recipe.

| Core | Role | +38% damage against |
|---|---|---|
| Stone | Soak damage and hold a mine | Iron |
| Iron | Fast single-target attacks | Crystal |
| Crystal | Slow runners from range | Lava |
| Lava | Hit clustered units | Nature |
| Nature | Heal nearby allies | Stone |

The next-wave display projects income with current mine ownership. It omits uncertain rewards from breaches, attacking towers, Strike, convoys and future mine captures. Works shows starting stock, projected stock, per-lane spend and remaining ingots. An unaffordable slot leaves its funds for a cheaper order. A free Stone guard covers a completely unfunded wave. Spare heat powers Blast, Mend and Rush.

Tap the objective for the exact condition and map information. Hold the factory until time expires, even after meeting the target. Gold road chevrons mark an 18% movement boost for both sides. Dragging a squad across roads near the two side bridges moves it laterally at just over twice its normal transfer speed.

Version-one saves are supported. The first load of a legacy battle assigns its previous single order to all three lanes. Your next changes are recorded independently in the same save format. Export a backup before switching builds. The original build cannot represent all three orders.

Each mission has four three-minute fronts. Across 60 missions, that gives 12 hours of combat at normal speed before retries. Find 50 relics, build 60 golem combinations and defeat the commander of each of the ten regions.

## Play and distribute

Upload the separate HTML5 archive intact. In itch.io select HTML, mark the file as playable in the browser, select portrait/mobile controls and start with a 720 × 1280 embed. Check the draft in a private window and on touch hardware before submitting. An itch.io submission and the public project page are separate steps.

The game loads local files. Saves live in this browser's local storage for the current origin. Use Settings to export and import a backup. A fresh site origin or private browsing window will have different save data.

- Pick a lane card, then a core. The order repeats every ten seconds. Tap Strike during the final two seconds to empower the lead golem and deflect siege fire.
- Tap a road to lead there. Drag a squad to another road. Split, Focus and Pair change the formation. Pinch the battlefield to zoom and double-tap to reset.
- Upgrade production in Works. Change body, weapon or evolution path in Build. Hold mines to generate more ore. Send units through a marked relic lane and complete the mission to secure the reward.
- Four three-minute fronts make a mission. Each has a survival condition plus the displayed goal. You can resume a saved battle or retry the current front. Trials run separately.
- Desktop controls include 1–5 for cores, A/S/D for roads, Q/W/E for abilities, R for Strike, F for Works and Space for pause.

## Deploy to GitHub Pages

The Pages workflow runs on pushes to `main` or a manual run on that branch. It builds the HTML5 and source ZIPs, compares every archived file with the checkout and checks the Nexus documents against `src/rules/`. It publishes `stage/` and the verified downloads. The deployed game loads its engine and assets locally without installation or external runtime services.

For a new release, run `npm run checks` and `bash package.sh`. Commit the updated source and stage together. The separate source ZIP captures the editable game, local packaging tools and test evidence. The repository additionally includes the compiled app and Pages workflow.

## Rebuild

Use Node 24 with npm, Git access to the pinned NexusEngine commit, and a POSIX shell. NexusEngine is pinned to the 0.0.9 development branch snapshot c4820cd95900292ed1a704b8fbbc41e8580e0e51. Its own package metadata reads 0.0.8. The runtime is bundled into the HTML5 archive. The engine repository is unchanged.

```sh
npm install
mkdir -p artifacts atlas
node build.mjs
python3 -m http.server 8100 --directory stage
```

Open the root served on port 8100. The source includes media for the static build. To package after editing, run `bash package.sh`. The default output folder in this source distribution is dist. The script uses Python 3 and unzip. The compiled entry point is the same in the static and source builds.

## Production structure

The nine reusable Sequence documents in src/rules are the inputs to the build. Edit them there and rebuild. The HTML5 archive contains bundled definitions alongside reference copies. Each sequence binds its declared steps to operations in src/factories.js.

| File | Responsibility |
|---|---|
| src/chronicle.js | Story, missions, route order, 10 bosses and 50 named relics |
| src/factories.js | Nexus runtime, world and enemy production, golem builds, progression and archive |
| src/battle.js | Deterministic 100 ms simulation ticks, resource production, combat, controls and rewards |
| src/orders.js | Per-lane orders, forecast, receipt, economy, objectives and legacy order conversion |
| src/roads.js | Hermite routes, river crossings, target selection and movement modifiers |
| src/light.js | Orthographic reflection, depth-based light shafts, PCF shadows, bloom and ACES tone mapping |
| src/models.js | 3D figures, terrain, towers, material and instance batches |
| src/scene.js and src/poses.js | Interactive world, camera, animation, hit testing and low-cost rendering |
| src/main.js | Menu flow, manual, saves, touch and keyboard, forge, tactical decisions and ending |
| stage/style.css and src/icons.js | Responsive layout, type, crests and relic marks |
| src/audio.js | Local soundtrack playback and event-based sound effects |

The scenery pass runs when a live camera view changes. It reflects static above-water geometry about the river surface, renders shadows, integrates a shallow light volume and combines the bloom buffer before tone mapping. Moving units use a separate layer and do not appear in the reflections. Lite and WebGL-free modes reuse chapter images and pose atlases baked from the same 3D project. The ten route layouts each have a mirrored variant.

Auto rendering keeps full geometry for capable devices. It switches to pose atlases made from the same Three.js models on software or slow renderers. WebGL-free browsers also use ten pre-rendered region backgrounds and a static forge preview. Live 3D can be selected when WebGL is available. For new models, rebuild the cached poses and environments with `npm run bake`. Set CHROMIUM_PATH to a compatible Chromium binary before running browser tasks.

## Regression checks

Run `npm run checks` to simulate three campaign runs and test the build combinations, combat rules and restore behavior. The bundled runtime drives the simulation. Run the checks before the browser scripts to produce the checkpoints they load. Each mode uses automated commands and standard gameplay state. Recorded browser checks use a fresh start and simulation checkpoints to exercise late game screens. They do not represent human completion or measured mobile hardware.

Use `bash package.sh` followed by `bash webqa.sh` and `bash screencheck.sh` to repeat the local browser checks on an extracted build. The browser scripts need Playwright, Python 3 and CHROMIUM_PATH. See evidence for the release results. Media credits and license notices are in stage/NOTICE.txt.

Run `bash embed.sh` after packaging to replay mission 1 in a local sandboxed browser frame starting from a fresh save. The harness advances animation timestamps. The game loop, resource consumption, inputs, mission durations and rewards are unchanged.

## Evidence guide

The three play logs each contain one row per front, with zero-based mission and front identifiers. Columns in order are mission, front, objective, outcome, objective score, target, remaining factory health, breaches, defeated enemies, friendly units forged, relic found and elapsed simulation ticks. A tick takes 0.1 seconds. The 240 fronts contribute 432,000 ticks total per successful run.

- campaign.log records results for all three difficulties. The automated strategy chooses a formation, sets a pattern on one lane, uses abilities, times Strike, purchases research and prioritizes ore production during mining objectives. The original first-pass strategy failed Veteran mission 58 on its mining front. No target, starting resources or difficulty modifiers were reduced for the successful replay. It awards progress through normal gameplay operations.
- final-systems.log covers 60 builds across both evolution branches and four rank states. It also covers all boss restores, pulse timing, resource costs, troop redirection, loss and progression.
- embedded.log records the accelerated end-to-end iframe playthrough. standard-browser.log covers 360 × 640 and 430 × 920 Chromium viewports, emulated taps, saving, import, upgrades, failure, late-game checkpoints and the ending.
- final-screen.log records 720 × 1280 viewport checks with automatic, WebGL-free and live 3D modes. Timing entries measure animation callback frequency in the sandbox using a short boss sequence. They do not establish sustained performance on a physical phone.
- zip-hash identifies the second-pass HTML5 build. zip-test.log records its archive checks. The package script verifies each restored file.

Only the HTML5 archive is meant for a browser game upload. The editable project and its test evidence are available separately.

## Ten-pass implementation map

| Pass | Result in this build |
|---|---|
| 1 · Foundation | Campaign sequence, scheduled combat, browser application, win and loss conditions, automatic save and recovery |
| 2 · Production | Drill, smelter, transport, automatic assembly, mine ownership, reserves and temporary rush orders |
| 3 · Creation | Five cores, four bodies and three tools produce 60 build patterns. Each changes the unit model and combat behavior. |
| 4 · Evolution | Two branches per core and three research tiers per branch. Branches can be switched after research. |
| 5 · Worlds | Ten region palettes, interactive mines and towers, three curved roads, bridges, weather hazards and local modifiers |
| 6 · Warfare | Enemy forecasts and reactions, counter relationships, siege fire, escort units, ten unique commanders, three formations and player-issued transfers |
| 7 · Campaign | 60 written mission briefs, 240 fronts, timed convoys, chapter introductions, reinforcements, chapter endings and a finale |
| 8 · Collecting | 50 named relics with lore and persistent effects, replay, achievements and the endless Crucible |
| 9 · Presentation | Live 3D forge, lit terrain, animated squads, damage cues, original music, low-cost model captures and portrait touch controls |
| 10 · Delivery | Static packing, archive comparison, visual review, scripted simulation, browser recovery, mobile viewport checks and an embedded mission |

This distribution contains the integrated release. The static game also runs on a local HTTP server. A match always uses the current in-game difficulty and assembly choices. The same mission seed produces the same orders given the same decisions and starting state.

Browser migration check in evidence/migration.log used an actual version-one export at 320 × 568. The test retained the existing wave, health, resources and recipe before two roads were reconfigured. No player save is distributed.
