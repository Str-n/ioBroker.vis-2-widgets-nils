![Logo](admin/vis-2-widgets-nils-fork.png)

# Material widgets for ioBroker.vis 2.0

![Number of Installations](http://iobroker.live/badges/vis-2-widgets-nils-installed.svg) ![Number of Installations](http://iobroker.live/badges/vis-2-widgets-nils-stable.svg) [![NPM version](http://img.shields.io/npm/v/iobroker.vis-2-widgets-nils.svg)](https://www.npmjs.com/package/iobroker.vis-2-widgets-nils)
[![Downloads](https://img.shields.io/npm/dm/iobroker.vis-2-widgets-nils.svg)](https://www.npmjs.com/package/iobroker.vis-2-widgets-nils)

[![NPM](https://nodei.co/npm/iobroker.vis-2-widgets-nils.png?downloads=true)](https://nodei.co/npm/iobroker.vis-2-widgets-nils/)

## Widgets

### Home Screen Fullscreen

Add **Home Screen Fullscreen** to the **EG** view, save, then open
`http://192.168.178.40:8082/vis-2/index.html#EG` in the device browser and wait for
the dashboard to load before adding it to the home screen. Remove an existing
shortcut and add it again to pick up the new installation settings. On iOS, use
Safari's Share → Add to Home Screen (enable **Open as Web App** if offered).
On Android, use Chrome's Add to Home screen / Install app menu.

The widget is visible only in the editor and has no runtime DOM or touch area.
It injects mobile web-app meta tags and replaces the page's manifest link with
the bundled `home-screen.webmanifest`. These settings remain until page reload,
even when navigating to another view. The manifest launches `index.html#EG` on
the current server, requests Android fullscreen, and allows iOS to use standalone
mode. iOS may retain the system status bar; a widget cannot force it away.

Chrome's normal install promotion requires HTTPS; the HTTP LAN URL may create a
regular browser shortcut instead. Use a trusted HTTPS endpoint for reliable app
installation. Browser support for metadata injected after page load varies. If
installation ignores it, the same manifest link and mobile meta tags must be
included in the host vis-2 HTML head before load. No widget can bypass these
browser restrictions. This widget does not provide offline operation.

The launch view and app name are defined in
`src-widgets/public/home-screen.webmanifest`; rebuild and reinstall the home-screen
app after changing them. Build with `npm run build` and deploy the widget package
using your usual ioBroker workflow before adding the widget in vis-2.

References: [Apple web-app configuration](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html),
[Chrome installation criteria](https://web.dev/articles/install-criteria).

For a standalone, hot-reloading preview of the button widgets, run `npm run preview:widgets` and open
<http://localhost:4174/test-dashboard.html>. It uses mock ioBroker values and does not require a deployment.

### Thermostat

![Thermostat](img/material-thermostat-1.png)

Additionally, it can show a history if you activated it.

### Dehumidifier

The **Dehumidifier** widget is a graphical 240 × 144 px control using the shared app theme.
Its default bindings are `0_userdata.0.Feuchtigkeit.Power_Mode` (boolean power) and
`0_userdata.0.Feuchtigkeit.Power_Mode_Level` (integer level). Both can be changed in the editor.
One, two, or three bars select low (1), medium (2), or high (3), writing the level and then
power `true`. The power button writes only `false`, preserving the last level.

Current temperature (°C) and relative humidity (%) remain visible above the controls, including when off.
They default to `0_userdata.0.Feuchtigkeit.T_in` and `0_userdata.0.Feuchtigkeit.rel_humidity_basement`;
both bindings can be changed in the editor. Missing or invalid readings display a dash.

The droplet, moving airflow, status bars, and selected button follow the current state values.
Missing power is shown with a question mark; missing level while on does not select a speed.
There is no separate physical running sensor: the running indication represents `Power_Mode`.
Controls have accessible labels, keyboard support, and tooltips; animation respects reduced motion.
The editor and **Read only** mode disable controls. A mock control is included in the local preview dashboard.

### Compact weather

The compact weather widget is designed for an approximately 370 × 150 px tile. It shows the current temperature and
condition, today's high/low, precipitation and wind speed, plus one or two forecast days.

It uses the `openweathermap` adapter by default and automatically binds its `forecast.current`, `forecast.day0`, and
`forecast.day1` states. An optional location label can be entered manually. To display a local outdoor sensor instead of
the API temperature, select its state under **Current temperature override**; all other values continue to come from
OpenWeatherMap. Individual API state IDs can be changed under **Advanced weather bindings**.

### Energy consumption

The **Energy consumption** widget fits a 370 × 150 px tile and displays current solar production, grid import/export,
and calculated home consumption. Animated arrows show the power direction; the ring and bar show the solar share of
home consumption. Animation respects reduced-motion preferences.

Default inputs are `sonoff.0.DVES_D10348.SML_curr` for grid power and `deyeidc.0.4154663299.Apo_t1` for solar production.
Both default to watts; each can be changed to kW independently. Positive grid values mean import and negative values mean
export. Enable **Invert grid sign** if your meter uses the opposite convention. Readings automatically display W or kW.

Home consumption is calculated as **signed grid power + solar production**, assuming no battery or other source/load
outside those measurements. For accurate results the solar input must represent power delivered to the home AC system.
An import-only meter cannot account for export. The solar share is the part of home consumption supplied by solar,
excluding exported surplus. Zero consumption has no percentage. Missing/invalid inputs stay unavailable; if export
exceeds measured production, the total is hidden and the widget asks you to check the readings. This displays
instantaneous power, not accumulated energy in kWh.

### Sun position

The **Sun position** widget is designed for a 370 × 150 px tile. It shows today's approximate sun path, a live marker
at the measured elevation, sunrise/sunset times, azimuth, elevation, outdoor brightness (lx), and cloudiness (%).
The completed path is solid and the remaining path is dotted. Below the horizon, the marker disappears and the tile
shows a nighttime status. Missing readings are shown as a dash; missing or outdated daily events hide the path.

Defaults use `followthesun.0.current.azimuth` / `altitude` and the `sunrise_time`, `solarnoon_time`, `sunset_time`, and
`solarnoon_altitude` states under `followthesun.0.short term.today` (the space is intentional). All state IDs are
editable, including for another adapter instance. The curve interpolates the three daily events; it is not an exact
astronomical ephemeris. Event timestamps use the browser's local day and timezone.

Enable **Compare winter and summer sun paths** to overlay this year's shortest and longest daily arcs from the
`thisYear.start of winter` and `thisYear.start of summer` groups. The widget plots both references and today's path
on shared local-time and elevation scales, so today's sunrise, sunset, and solar-noon height appear between them.
The winter and summer sunrise, noon, sunset, and noon-altitude state IDs are editable in the **Live data** settings.

Brightness uses `0_userdata.0.sunlight.overall.estimated` by default and can be changed in the widget settings.
Cloudiness defaults to `openweathermap.0.forecast.current.clouds`. Cloudiness and weather condition control the sun
marker glow; missing brightness readings remain a dash. The preview places both widgets beside the same scene controls.

### Sunlight floor plan

The Sunlight floor plan widget adds directional sun patches and a separate diffuse daylight wash to the bundled EG, OG,
DG, or basement floor plan, or a plan drawn from scratch. It uses the current sun azimuth and elevation from `followthesun.0.current`; select the matching
azimuth and elevation child states in the widget editor. The floor plan orientation defaults to top 163°, right 253°,
bottom 343°, and left 73°.

Estimated brightness in lux is the default and primary input, using
`0_userdata.0.sunlight.overall.estimated`. If it has no numeric value, the widget falls back to the existing
`0_userdata.0.sunlight.neuwied.globalRadiationAvgWm2` radiation state. Lux is converted to a W/m² equivalent using
120 lx per W/m², and the clear-sky reference remains configurable, normally 1000 W/m². When neither state has a
numeric value, cloudiness and weather condition below `openweathermap.0.forecast.current` provide the fallback. You can
select cloudiness as the primary input. Optional cloudiness and condition states determine how much of the available
light is direct or diffuse.

The model separates measured daylight into directional and diffuse components. Direct light is restricted by the
current sun direction and each window's outward azimuth. It forms a room-clipped patch that becomes softer as cloud
cover increases and warmer as the sun gets lower. Rays stop at the first room wall, including in concave rooms; low sun
creates a soft wall reflection even when the floor projection exceeds the drawing limit. Diffuse light depends on exposed
window area and room size. At night the solar overlay fades away.

Open **Edit floor plan geometry** to draw **Outer wall** outlines and **Inner wall** partitions. Click corners in order,
then **Finish wall**. A **Closed outline** fills the floor; open wall paths retain intentional openings. Drag walls or
their corners, edit corner coordinates, add/remove corners, or change the wall type. Select **Custom** for a blank canvas
and set its width and height. Orthogonal drawing is available for walls, rooms and windows.

The bundled floors use editable JSON drawings with exactly the original SVG coordinates. Existing `eg`, `og`, `dg`, and
`basement` selections and saved room/window/light bindings continue working without a manual migration. Drawing edits
are saved with that floor's `floorConfigurations`; original SVG files and explicit **legacy SVG** choices remain available.
Legacy choices share their floor's lighting configuration and do not offer wall editing.

Add a room and click its corners in order, then choose **Finish room**, or select a closed wall and choose **Create room
from outline**. Rooms define the sunlight clipping regions separately from walls; update room corners when changing the
corresponding walls. Select
the room before adding windows or lights. Drag along a wall to place a window; endpoints snap to nearby room boundaries,
and the outward azimuth is inferred from that boundary. Set its sash count to 1, 2, or 3 to divide the opening into
separate patches. Geometry uses the floor plan's `viewBox` coordinates and is saved separately for each floor. Crossing room
edges are rejected. Escape cancels the current drawing or drag before closing the editor.

Place light bubbles inside rooms and assign their on/off state IDs and brightness in lumens. Their local warm glow
stays visible in large rooms, while the broader room illumination depends on room size. Daylight reduces the lamp's
visual contribution. Removing a room also removes its windows and lights.

Blind positions are treated as exposed percentages: 100 means fully open, 50 leaves the bottom half of the glass
exposed, 10 leaves only the bottom tenth exposed, and 0 blocks the window's daylight. The exposed lower window band determines
the near and far rays and therefore the floor patch length. Diffuse daylight also weakens with smaller exposed areas.
A configured blind with a missing or invalid value contributes no daylight until it reports a valid position.

Default physical geometry is 2.5 m room height, 1.35 m window height, and 0.9 m sill height. These can be set per
window, with room height shared by the widget. Each window also has a direct sunlight elevation cutoff, defaulting to 10°;
sun below that angle adds indirect room light but does not cast a direct floor patch or wall reflection, modeling an
outside obstruction such as a neighboring building. SVG scale defaults to 50 units per meter, with a 650-unit projection cap. Adjust the scale to match the
bundled floorplan drawings. The bundled coordinate spaces are EG 756 × 699, OG 581 × 704, DG 577 × 700, and basement
756 × 699. The widget shows one live floor at a time.

Run `npm run test:sunlight` for geometry and lighting regressions. Start `npm run preview:widgets`, then run
`npm run test:sunlight:browser` to exercise lighting scenarios and the editor in Chromium. Set `SUNLIGHT_PREVIEW_URL`
if the preview uses a different port. Browser screenshots are written to the system temporary directory under
`sunlight-review` (or `SUNLIGHT_ARTIFACTS`). The preview includes a geometry editor beside the sunlight controls.

### Actual value with chart

The Actual widget follows the shared app theme with labeled sensor readings, subtle unit text,
and matching history colors. Existing state bindings, icons, units, precision, font settings,
and custom colors are retained. Select a card with history to open its themed chart dialog;
keyboard users can press Enter or Space. **Without card** embeds the readings and chart on a
transparent background. Missing values display a dash, and reduced-motion preferences disable value fades.

![Actual value](img/material-actual-value-1.png)

![Actual value with chart](img/material-actual-value-2.png)

### HTML Template

![HTML](img/material-html-1.png)

HTML template can be used to show any HTML code.
Additionally, you can show an image or iframe with this widget too.

### Blinds

![Blinds](img/material-blinds-1.png)

![Blinds](img/material-blinds-2.png)

### Time picker

## Todo

-   Extend Blinds with shutter
<!--
    Placeholder for the next version (at the beginning of the line):
    ### **WORK IN PROGRESS**
-->

## Changelog
### 1.6.7 (2026-05-17)

-   (@GermanBluefox) Corrected error with button and alarm widget

### 1.6.1 (2026-03-14)

-   (@GermanBluefox) Corrected error with select value widget

### 1.6.0 (2025-09-03)

-   (@GermanBluefox) Corrected "Actual" widget

### 1.5.3 (2025-08-27)
-   (@GermanBluefox) Added support for older Android devices

### 1.5.0 (2025-05-19)

-   (bluefox) Corrected thermostat slider
-   (bluefox) Rewritten with TypeScript and vite
-   (bluefox) Corrected blinds control
-   (bluefox) Added disabled mode additionally to hidden mode in the 'switches and buttons' widget
-   (bluefox) Added `_ts=Date.now()` to camera URL to disable the browser cache
-   (bluefox) Simple state has a new option - step
-   (bluefox) Added new navigation widget: jump to view, url or list of views

[Older changelogs can be found there](CHANGELOG_OLD.md)## License

The MIT License (MIT)

Copyright (c) 2022-2026 Denis Haev <dogafox@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

### Trash widget

The **Trash** widget (`tplNils2Trash`) displays a compact bin when its days-left
value is strictly below the configured threshold (default: **7**). Select
`trashschedule.0.type.<type>.daysLeft`; the editor automatically fills in the
sibling `.completed` state. Both state bindings remain editable.

Set **Number of bins** from 1 (default) to 4 to combine collections in one
button. Each bin has its own color, days-left state, and completed state. The
button displays the bin with the smallest days-left value below the threshold
and writes only that bin's completed state. Completed bins remain selected until
the schedule changes. If no bin qualifies, the button is hidden. Equal day counts
use the first configured bin.

Choose green, brown, black, or blue for each bin. Clicking toggles `.completed`:
true shows a gray bin with a check mark, and clicking again undoes it. Missing
days-left data hides the widget at runtime; missing completion data disables
clicking. The widget remains visible in the editor for configuration.

Run `npm run setup:local-test` to preview all four colors, toggle completion,
and change days-left values. With the preview running, use
`node scripts/check-trash-preview.cjs` for browser interaction checks.

### Theme selector

Add the **Theme selector** widget (`tplNils2ThemeSelector`) to a view to choose
between **Ocean**, **Daytime**, **Midnight**, **Plum**, **Happy Mode**, **Graphite**,
and **Christmas**. Ocean is the default outside December.

Christmas runs automatically throughout December according to the browser's
local calendar. It adds a starry sky, a shooting star, and string lights to the
dashboard, changes bulb icons to candles, and puts a Santa hat on the person in
the blind dialog. The selector displays the active seasonal theme in December.
On January 1, the previous choice returns automatically.

Selection updates theme-aware widgets, their dialogs, and layouts using the
shared theme tokens immediately. Explicit widget colors still take precedence.
The choice is saved in localStorage for this browser and site, restored on reload
(even on views without the selector), and synchronized between open tabs. Other
devices retain their own selection. If storage is unavailable, the theme still
changes for the current page session. Selecting Ocean restores the default. Saved Forest or Ember selections fall back
to Ocean.

The existing light/dark **Theme switcher** remains a separate widget for the host
application. The new selector controls the SmartHome color presets.

Use `npm run setup:local-test` to preview the selector. Run
`node scripts/check-theme-selector-preview.cjs` with the preview server running
to check the seven palettes, live updates, persistence, and December rollover.
