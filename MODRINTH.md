# Modrinth release sheet

This file is the source of truth for the Modrinth project settings, version metadata, and listing body. The listing body starts after the horizontal rule.

## Project settings

| Field | Value |
| --- | --- |
| Title | **Cinematic Zoom Extended** |
| Slug | `cinematic-zoom-extended` |
| Project type | Mod |
| Project ID | `lMrP302U` |
| Status | Submitted for review on 2026-12-23. |
| Disclosures | Derivative content: Cinematic Zoom (Fabric), Cinematic Zoom, the icon's curtain texture. AI-generated content: code and text. |
| CurseForge project ID | `1763623` (slug `cinematic-zoom-extended`), uploaded with `scripts/publish-curseforge.py` |
| Summary | A configurable zoom with animated cinema bars and two profiles, forked from Mel1x's Cinematic Zoom. |
| License | MIT |
| Environment | Client-side only (`client_only`) |
| Featured categories | `utility` |
| Additional categories | *(none)* |
| Source | https://github.com/simply-sunny/cinematic-zoom-extended |
| Issues | https://github.com/simply-sunny/cinematic-zoom-extended/issues |
| Discord | *(none)* |
| Donation links | *(none)* |
| Icon | `src/main/resources/assets/cinematiczoom/icon.png` — 512×512 PNG |
| Featured gallery image | `art/gallery/cinematic.png`, 1920×1080 |

## Version metadata

Versions use channel `release` and one version per jar. Fabric jars list loaders `fabric` and `quilt` and the versions below. Forge and NeoForge jars list `forge` or `neoforge` and their exact Minecraft version: 1.20.1, 1.21.1, 1.21.2 (NeoForge only), 1.21.5, 1.21.7, 1.21.11, 26.1, 26.2, 26.3, or 26.4.1. Filenames are `cinematic-zoom-extended-<jar>-<loader>-<version>.jar`. Version names follow `Cinematic Zoom Extended 1.4.3 (1.21.2–1.21.4, Fabric)`.

| Jar | Fabric and Quilt `game_versions` |
| --- | --- |
| `1.20.1` | `1.20.1` |
| `1.21.1` | `1.21.1` |
| `1.21.2-1.21.4` | `1.21.2`, `1.21.3`, `1.21.4` |
| `1.21.5-1.21.6` | `1.21.5`, `1.21.6` |
| `1.21.7-1.21.8` | `1.21.7`, `1.21.8` |
| `1.21.9-1.21.11` | `1.21.9`, `1.21.10`, `1.21.11` |
| `26.1` | `26.1`, `26.1.1`, `26.1.2` |
| `26.2` | `26.2` |
| `26.3` | `26.3` |
| `26.4` | `26.4`, `26.4.1` |

### Dependencies

| Project | ID | Type | Applies to |
| --- | --- | --- | --- |
| Fabric API | `P7dR8mSH` | Required | Fabric |
| Cloth Config API | `9s6osm5g` | Required | Fabric, NeoForge, Forge 1.20.1 |
| Mod Menu | `mOgUt4GM` | Required | Fabric |
| Cinematic Zoom (Fabric) | `LBKcRJTu` | Incompatible | Fabric |

## Gallery

Upload in this order, with `cinematic` featured. Gallery files must be under **5 MiB** each.

| File | Title | Description |
| --- | --- | --- |
| `art/gallery/cinematic.png` | Cinematic zoom | Hold C and the view eases in while black bars slide across the screen. The zoom level shows in the bottom bar. |
| `art/gallery/aspect-ratios.png` | Aspect ratios | Press the left and right arrow keys while zoomed to switch ratios, such as 2.39:1, 1:1 or the 4:3 shown here. |
| `art/gallery/regular-zoom.png` | Regular zoom | Hold V for a second profile with no bars and its own magnification, shown here at 5×. Scroll to zoom further. |
| `art/gallery/ultra-wide.png` | Ultra-wide | Turn on "Allow ultrawide zoom" in General to zoom out as far as 0.5×. |
| `art/gallery/settings.png` | Settings | Spyglass mode, the screenshot shutter and scrolling are in General. Each profile has its own tab. Open them from Mod Menu. |

---

# Cinematic Zoom Extended

A fork of [Cinematic Zoom (Fabric)](https://modrinth.com/mod/cinematic-zoom-fabric) with two zoom profiles, animated cinema bars, custom easing and ultra-wide zoom.

## Features

- Hold or toggle zoom with animated cinema bars
- Camera-shutter screenshots
- Two independent aspect profiles
- Six easing curves
- Ultra-wide zoom (0.5×) and scroll magnification
- Mouse sensitivity scaling and view bobbing removal
- Independent HUD, crosshair and hand hiding
- Spyglass mode and [Flashback](https://modrinth.com/mod/flashback) replay support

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

- Forked from [Cinematic Zoom (Fabric)](https://modrinth.com/mod/cinematic-zoom-fabric) by [Mel1x](https://github.com/mel1x) ([source](https://github.com/mel1x/CinematicZoom)), published with permission.
- Based on the original [Cinematic Zoom](https://modrinth.com/mod/cinematiczoom-original) by [KubePixel](https://modrinth.com/user/KubePixel).
- The icon's curtain texture is by ColoredChromium ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [source](https://www.deviantart.com/coloredchromium/art/Curtains-Red-Transparency-Light-424984584)).

Distributed under the [MIT License](https://github.com/simply-sunny/cinematic-zoom-extended/blob/main/LICENSE), with the original copyright notice preserved. Not affiliated with or endorsed by Mojang, Microsoft, Mel1x or KubePixel. Minecraft is a trademark of Mojang Studios.
