# CurseForge release sheet

This file records the CurseForge project settings and uploaded release filenames. The listing body starts after the horizontal rule. It matches `MODRINTH.md` except that mod links stay on CurseForge. Gallery images, titles and descriptions come from the Gallery table in `MODRINTH.md`.

## Project settings

| Field | Value |
| --- | --- |
| Name | Cinematic Zoom Extended |
| Slug | `cinematic-zoom-extended` |
| Project ID | `1763623` |
| Class | Mods |
| Summary | A configurable zoom with animated cinema bars and two profiles, forked from Mel1x's Cinematic Zoom. |
| License | MIT |
| Environment | Client-side only |
| Loaders | Fabric, Quilt, Forge, NeoForge |
| Avatar | `src/main/resources/assets/cinematiczoom/icon.png` |
| Source | https://github.com/simply-sunny/cinematic-zoom-extended |
| Issues | https://github.com/simply-sunny/cinematic-zoom-extended/issues |
| Required dependencies | Fabric: Fabric API (`fabric-api`), Cloth Config (`cloth-config`), Mod Menu (`modmenu`). NeoForge and Forge 1.20.1: Cloth Config. Forge 1.21.1 and newer: none. |

## Version metadata

The published 1.0.0 files retain these filenames. File IDs are not recorded in the repository; read them from the existing project before publishing another version.

| JAR | Minecraft | Java |
| --- | --- | --- |
| `cinematiczoom-extended-1.20.1-1.0.0.jar` | 1.20.1 | 17 |
| `cinematiczoom-extended-1.21.1-1.0.0.jar` | 1.21.1 | 21 |
| `cinematiczoom-extended-1.21.2-1.21.4-1.0.0.jar` | 1.21.2–1.21.4 | 21 |
| `cinematiczoom-extended-1.21.5-1.21.6-1.0.0.jar` | 1.21.5–1.21.6 | 21 |
| `cinematiczoom-extended-1.21.7-1.21.8-1.0.0.jar` | 1.21.7–1.21.8 | 21 |
| `cinematiczoom-extended-1.21.9-1.21.11-1.0.0.jar` | 1.21.9–1.21.11 | 21 |
| `cinematiczoom-extended-26.1-1.0.0.jar` | 26.1, 26.1.1, 26.1.2 | 25 |
| `cinematiczoom-extended-26.2-1.0.0.jar` | 26.2 | 25 |
| `cinematiczoom-extended-26.3-1.0.0.jar` | 26.3 | 25 |

1.1.0 and newer use `cinematic-zoom-extended-<jar>-<loader>-<version>.jar`, one file per jar. Fabric jars carry the Quilt tag and the same Minecraft versions as the table in `MODRINTH.md`. Forge and NeoForge jars carry their exact Minecraft version. The upload script reads the version and prefix from `gradle.properties` and the notes from `CHANGELOG.md`. Bump `mod_version` and add release notes before publishing changed jars.

The uploaded 1.4.0 files and their file IDs:

| JAR | File ID |
| --- | --- |
| `cinematic-zoom-extended-1.20.1-fabric-1.4.0.jar` | `9940317` |
| `cinematic-zoom-extended-1.20.1-neoforge-1.4.0.jar` | `9940318` |
| `cinematic-zoom-extended-1.20.1-forge-1.4.0.jar` | `9940319` |
| `cinematic-zoom-extended-1.21.1-fabric-1.4.0.jar` | `9940320` |
| `cinematic-zoom-extended-1.21.1-neoforge-1.4.0.jar` | `9940321` |
| `cinematic-zoom-extended-1.21.1-forge-1.4.0.jar` | `9940322` |
| `cinematic-zoom-extended-1.21.2-1.21.4-fabric-1.4.0.jar` | `9940323` |
| `cinematic-zoom-extended-1.21.2-neoforge-1.4.0.jar` | `9940324` |
| `cinematic-zoom-extended-1.21.5-1.21.6-fabric-1.4.0.jar` | `9940325` |
| `cinematic-zoom-extended-1.21.5-neoforge-1.4.0.jar` | `9940326` |
| `cinematic-zoom-extended-1.21.5-forge-1.4.0.jar` | `9940327` |
| `cinematic-zoom-extended-1.21.7-1.21.8-fabric-1.4.0.jar` | `9940328` |
| `cinematic-zoom-extended-1.21.7-neoforge-1.4.0.jar` | `9940329` |
| `cinematic-zoom-extended-1.21.7-forge-1.4.0.jar` | `9940330` |
| `cinematic-zoom-extended-1.21.9-1.21.11-fabric-1.4.0.jar` | `9940331` |
| `cinematic-zoom-extended-1.21.11-neoforge-1.4.0.jar` | `9940332` |
| `cinematic-zoom-extended-1.21.11-forge-1.4.0.jar` | `9940333` |
| `cinematic-zoom-extended-26.1-fabric-1.4.0.jar` | `9940334` |
| `cinematic-zoom-extended-26.1-neoforge-1.4.0.jar` | `9940335` |
| `cinematic-zoom-extended-26.1-forge-1.4.0.jar` | `9940336` |
| `cinematic-zoom-extended-26.2-fabric-1.4.0.jar` | `9940337` |
| `cinematic-zoom-extended-26.2-neoforge-1.4.0.jar` | `9940338` |
| `cinematic-zoom-extended-26.2-forge-1.4.0.jar` | `9940339` |
| `cinematic-zoom-extended-26.3-fabric-1.4.0.jar` | `9940340` |
| `cinematic-zoom-extended-26.3-neoforge-1.4.0.jar` | `9940341` |
| `cinematic-zoom-extended-26.3-forge-1.4.0.jar` | `9940342` |

The uploaded 1.3.0 files and their file IDs:

| JAR | File ID |
| --- | --- |
| `cinematic-zoom-extended-1.20.1-fabric-1.3.0.jar` | `9604484` |
| `cinematic-zoom-extended-1.20.1-neoforge-1.3.0.jar` | `9604485` |
| `cinematic-zoom-extended-1.20.1-forge-1.3.0.jar` | `9604486` |
| `cinematic-zoom-extended-1.21.1-fabric-1.3.0.jar` | `9604487` |
| `cinematic-zoom-extended-1.21.1-neoforge-1.3.0.jar` | `9604488` |
| `cinematic-zoom-extended-1.21.1-forge-1.3.0.jar` | `9604489` |
| `cinematic-zoom-extended-1.21.2-1.21.4-fabric-1.3.0.jar` | `9604490` |
| `cinematic-zoom-extended-1.21.2-neoforge-1.3.0.jar` | `9604491` |
| `cinematic-zoom-extended-1.21.5-1.21.6-fabric-1.3.0.jar` | `9604492` |
| `cinematic-zoom-extended-1.21.5-neoforge-1.3.0.jar` | `9604493` |
| `cinematic-zoom-extended-1.21.5-forge-1.3.0.jar` | `9604494` |
| `cinematic-zoom-extended-1.21.7-1.21.8-fabric-1.3.0.jar` | `9604495` |
| `cinematic-zoom-extended-1.21.7-neoforge-1.3.0.jar` | `9604496` |
| `cinematic-zoom-extended-1.21.7-forge-1.3.0.jar` | `9604497` |
| `cinematic-zoom-extended-1.21.9-1.21.11-fabric-1.3.0.jar` | `9604498` |
| `cinematic-zoom-extended-1.21.11-neoforge-1.3.0.jar` | `9604499` |
| `cinematic-zoom-extended-1.21.11-forge-1.3.0.jar` | `9604500` |
| `cinematic-zoom-extended-26.1-fabric-1.3.0.jar` | `9604501` |
| `cinematic-zoom-extended-26.1-neoforge-1.3.0.jar` | `9604502` |
| `cinematic-zoom-extended-26.1-forge-1.3.0.jar` | `9604503` |
| `cinematic-zoom-extended-26.2-fabric-1.3.0.jar` | `9604504` |
| `cinematic-zoom-extended-26.2-neoforge-1.3.0.jar` | `9604505` |
| `cinematic-zoom-extended-26.2-forge-1.3.0.jar` | `9604506` |
| `cinematic-zoom-extended-26.3-fabric-1.3.0.jar` | `9604507` |
| `cinematic-zoom-extended-26.3-neoforge-1.3.0.jar` | `9604508` |
| `cinematic-zoom-extended-26.3-forge-1.3.0.jar` | `9604509` |

The uploaded 1.2.0 files and their file IDs:

| JAR | File ID |
| --- | --- |
| `cinematic-zoom-extended-1.20.1-fabric-1.2.0.jar` | `9486589` |
| `cinematic-zoom-extended-1.20.1-neoforge-1.2.0.jar` | `9486590` |
| `cinematic-zoom-extended-1.20.1-forge-1.2.0.jar` | `9486591` |
| `cinematic-zoom-extended-1.21.1-fabric-1.2.0.jar` | `9486592` |
| `cinematic-zoom-extended-1.21.1-neoforge-1.2.0.jar` | `9486593` |
| `cinematic-zoom-extended-1.21.1-forge-1.2.0.jar` | `9486594` |
| `cinematic-zoom-extended-1.21.2-1.21.4-fabric-1.2.0.jar` | `9486595` |
| `cinematic-zoom-extended-1.21.2-neoforge-1.2.0.jar` | `9486596` |
| `cinematic-zoom-extended-1.21.5-1.21.6-fabric-1.2.0.jar` | `9486597` |
| `cinematic-zoom-extended-1.21.5-neoforge-1.2.0.jar` | `9486598` |
| `cinematic-zoom-extended-1.21.5-forge-1.2.0.jar` | `9486599` |
| `cinematic-zoom-extended-1.21.7-1.21.8-fabric-1.2.0.jar` | `9486600` |
| `cinematic-zoom-extended-1.21.7-neoforge-1.2.0.jar` | `9486601` |
| `cinematic-zoom-extended-1.21.7-forge-1.2.0.jar` | `9486602` |
| `cinematic-zoom-extended-1.21.9-1.21.11-fabric-1.2.0.jar` | `9486603` |
| `cinematic-zoom-extended-1.21.11-neoforge-1.2.0.jar` | `9486604` |
| `cinematic-zoom-extended-1.21.11-forge-1.2.0.jar` | `9486605` |
| `cinematic-zoom-extended-26.1-fabric-1.2.0.jar` | `9486606` |
| `cinematic-zoom-extended-26.1-neoforge-1.2.0.jar` | `9486607` |
| `cinematic-zoom-extended-26.1-forge-1.2.0.jar` | `9486608` |
| `cinematic-zoom-extended-26.2-fabric-1.2.0.jar` | `9486609` |
| `cinematic-zoom-extended-26.2-neoforge-1.2.0.jar` | `9486610` |
| `cinematic-zoom-extended-26.2-forge-1.2.0.jar` | `9486611` |
| `cinematic-zoom-extended-26.3-fabric-1.2.0.jar` | `9486612` |
| `cinematic-zoom-extended-26.3-neoforge-1.2.0.jar` | `9486613` |
| `cinematic-zoom-extended-26.3-forge-1.2.0.jar` | `9486614` |

The uploaded 1.1.0 files and their file IDs:

| JAR | File ID |
| --- | --- |
| `cinematic-zoom-extended-1.20.1-fabric-1.1.0.jar` | `9439030` |
| `cinematic-zoom-extended-1.20.1-neoforge-1.1.0.jar` | `9439031` |
| `cinematic-zoom-extended-1.20.1-forge-1.1.0.jar` | `9439032` |
| `cinematic-zoom-extended-1.21.1-fabric-1.1.0.jar` | `9439033` |
| `cinematic-zoom-extended-1.21.1-neoforge-1.1.0.jar` | `9439034` |
| `cinematic-zoom-extended-1.21.1-forge-1.1.0.jar` | `9439042` |
| `cinematic-zoom-extended-1.21.2-1.21.4-fabric-1.1.0.jar` | `9439043` |
| `cinematic-zoom-extended-1.21.2-neoforge-1.1.0.jar` | `9439044` |
| `cinematic-zoom-extended-1.21.5-1.21.6-fabric-1.1.0.jar` | `9439045` |
| `cinematic-zoom-extended-1.21.5-neoforge-1.1.0.jar` | `9439046` |
| `cinematic-zoom-extended-1.21.5-forge-1.1.0.jar` | `9439047` |
| `cinematic-zoom-extended-1.21.7-1.21.8-fabric-1.1.0.jar` | `9439048` |
| `cinematic-zoom-extended-1.21.7-neoforge-1.1.0.jar` | `9439049` |
| `cinematic-zoom-extended-1.21.7-forge-1.1.0.jar` | `9439050` |
| `cinematic-zoom-extended-1.21.9-1.21.11-fabric-1.1.0.jar` | `9439053` |
| `cinematic-zoom-extended-1.21.11-neoforge-1.1.0.jar` | `9439054` |
| `cinematic-zoom-extended-1.21.11-forge-1.1.0.jar` | `9439055` |
| `cinematic-zoom-extended-26.1-fabric-1.1.0.jar` | `9439056` |
| `cinematic-zoom-extended-26.1-neoforge-1.1.0.jar` | `9439057` |
| `cinematic-zoom-extended-26.1-forge-1.1.0.jar` | `9439058` |
| `cinematic-zoom-extended-26.2-fabric-1.1.0.jar` | `9439059` |
| `cinematic-zoom-extended-26.2-neoforge-1.1.0.jar` | `9439060` |
| `cinematic-zoom-extended-26.2-forge-1.1.0.jar` | `9439061` |
| `cinematic-zoom-extended-26.3-fabric-1.1.0.jar` | `9439062` |
| `cinematic-zoom-extended-26.3-neoforge-1.1.0.jar` | `9439063` |
| `cinematic-zoom-extended-26.3-forge-1.1.0.jar` | `9439065` |

```bash
./gradlew test buildAll
for mc in 1.21.1 1.21.5 1.21.7 1.21.11 26.1 26.2 26.3 26.4.1; do ./gradlew -p platform/forge build -Pmc=$mc; done
for mc in 1.21.1 1.21.2 1.21.5 1.21.7 1.21.11 26.1 26.2 26.3 26.4.1; do ./gradlew -p platform/neoforge build -Pmc=$mc; done
./gradlew -p platform/forge-1.20.1 build
./gradlew -p platform/forge-1.20.1 clean build -PlegacyNeo
python3 scripts/publish-curseforge.py 1763623 --dry-run
```

Set `CURSEFORGE_API_KEY` in the environment for the dry run or upload. The dry run reads CurseForge version tags and prints upload metadata. Remove `--dry-run` only when publishing a new release.

---

# Cinematic Zoom Extended

A fork of [Cinematic Zoom (Fabric)](https://www.curseforge.com/minecraft/mc-mods/cinematic-zoom-fabric) with two zoom profiles, animated cinema bars, custom easing and ultra-wide zoom.

## Features

- Hold or toggle zoom with animated cinema bars
- Camera-shutter screenshots
- Two independent aspect profiles
- Six easing curves
- Ultra-wide zoom (0.5×) and scroll magnification
- Mouse sensitivity scaling and view bobbing removal
- Independent HUD, crosshair and hand hiding
- Spyglass mode and [Flashback](https://github.com/Moulberry/Flashback) replay support

## Changes from Cinematic Zoom (Fabric)

- Forge and NeoForge versions
- A second profile with its own key and no bars
- Aspect ratios you can switch while zoomed
- Easing curves for the zoom and the bars
- Zooming out to 0.5×, and in up to 500×
- Mouse sensitivity scaling and view bobbing removal
- Separate settings to hide the HUD, crosshair and hands
- Camera shutter on screenshots
- Settings import from other zoom mods

## Installation

For Minecraft 1.20.1 to 26.4.1 on Fabric, Quilt, Forge or NeoForge. Client-side only.

1. Install these for your Minecraft version:
   - Fabric or Quilt: Fabric API, Cloth Config and Mod Menu
   - NeoForge and Forge 1.20.1: Cloth Config
2. Put the jar for your version and loader in `mods`.
3. Remove any other Cinematic Zoom build.

## Credits

- Forked from [Cinematic Zoom (Fabric)](https://www.curseforge.com/minecraft/mc-mods/cinematic-zoom-fabric) by [Mel1x](https://github.com/mel1x) ([source](https://github.com/mel1x/CinematicZoom)), published with permission.
- Based on the original [Cinematic Zoom](https://www.curseforge.com/minecraft/mc-mods/cinematic-zoom) by [KubePixel](https://www.curseforge.com/members/kubepixel/projects).
- The icon's curtain texture is by ColoredChromium ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [source](https://www.deviantart.com/coloredchromium/art/Curtains-Red-Transparency-Light-424984584)).

Distributed under the [MIT License](https://github.com/simply-sunny/cinematic-zoom-extended/blob/main/LICENSE), with the original copyright notice preserved. Not affiliated with or endorsed by Mojang, Microsoft, Mel1x or KubePixel. Minecraft is a trademark of Mojang Studios.
