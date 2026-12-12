# Rewind:Replay Media Center

A local Windows media center with an extensive music visualization suite: living Dots, audio-reactive 3D scenes, oscilloscopes, spectrum analyzers, Butterchurn and artwork collages. Browse movies, TV, music and game/app shortcuts in one place. No media server is required.

Independent MIT-licensed fork of [Basswaves/Skrin](https://github.com/basswaves/skrin), originally Kinema. Original authorship and third-party notices remain in LICENSE and NOTICE.md.

**Fork development:** Developed by OpenAI Codex with assistance from Brian.

![Rewind:Replay Media Center](public/rewind-replay-brand.png)

## Music that fills the screen

Rewind:Replay Media Center turns your local music collection into a full-screen visual experience, from classic Winamp-style visuals to our own evolving Dots patterns and audio-reactive 3D scenes.

- **Tokyo Night:** five layers of scrolling pixel-art skyline, water reflections and looping landmark scenes: Tokyo Tower, fire-breathing kaiju, a robot firing and ducking, and an animated Eva-versus-Angel battle. Save camera direction, speed, lighting and character animation controls.
- **Retro games and graphics:** autonomous Asteroids and beat-driven Missile Defense, plus slow Memphis shapes and Headroom-style perspective walls, pyramids and extruded hexagons with optional VHS distortion.
- **Christmas Forest:** a dotted five-tier Christmas-tree forest with random widths and heights, small trees in the flight path, black depth-occluding cones, blinking red/white ornaments and steady green lights/star dots. Includes falling dot snow, rolling dotted terrain, blue sky dots, white stars and a dotted horizon glow. Switch to a single tree or tune the flight speed, dot sizes, hill height, ground/sky brightness and snowfall.
- **Matrix:** classic Code Rain, code-covered Room, Endless Hallway and Code City. The 3D scenes map animated characters onto room surfaces and buildings, with optional slow camera movement. Adjust character size, speed, brightness, green/teal/amber/ice-white colors and audio response; hold a scene, rotate selected scenes or change per song.
- **Pixel Art — Tetris Wall:** an autonomous full-width tetromino board with tiny blocks, musical-onset drops, animated falling pieces and flashing line clears. Choose Beat-driven, Ambient or Both; adjust the grid, pieces per drop, beat sensitivity and fallback interval. Uses the shared Dots palettes, including saved sets and album-art sampling.
- **Twinkle Lights:** soft, scattered bokeh lights that breathe and twinkle in any palette. Optional music response adds gentle onset-driven brightness. Save the light count and softness; ambient animation continues without audio capture.
- **3D audio scenes:** a slowly rotating displaced sphere whose surface rises and falls with the music; a waveform cube with audio running along all 12 edges or pulsing its vertices; and a landscape you can travel through or rotate above.
- **Oscilloscopes and geometric traces:** Horizontal waveform, Stereo X–Y, Orbit, Spiral, 3D helix, Rosette and Donut helix, with glow, trails, an optional grid, slow 3D rotation and adjustable transitions between scope modes.
- **Living Dots:** frequency-reactive Pulse Dots; Merging Dots that join, capture neighbors and separate; Conway’s Game of Life; and Fireworks, Water Ripple, Snow and Rain Dots. Tune the shared grid and motion speed, use beat-driven timing where supported, and adjust snow and rain amounts independently.
- **Classic music visuals:** Butterchurn’s MilkDrop-style presets, plus Radial spectrum, Retro LED and Color spectrum analyzers. Bouncing balls adds a branching, wall-bouncing screensaver-style effect with a configurable population limit.
- **Artwork and image play:** sharp or blurred artist-art slideshows, your own image folders, muted video backgrounds, and Sticker collage that builds a layered wall of images on musical onsets or an ambient timer. Adjustable blur and collage controls let you shape the result.
- **Make it yours:** seasonal palettes, Teal/Coral and Teal/Blue sets, album-art color sampling, and a palette editor for saving your own two-, three- or four-color Dots sets. Keep one effect, rotate selected effects on a timer or change with each song. Scope modes remember their own scale and zoom; album art and track information can stay visible in three sizes.

Visualizers run inside Rewind:Replay’s full-screen music player, with controls in a collapsible panel. Butterchurn is a third-party visualizer; its credits and licenses are included.

## Screenshots

Captured from the app with a demo library. Visualizer views show the live playback controls; no personal media paths or keys are included.

![Main screen](docs/screenshots/main-screen.png)

| Tokyo Night | Christmas Forest |
| --- | --- |
| ![Tokyo Night](docs/screenshots/tokyo-night.png) | ![Christmas Forest](docs/screenshots/christmas-forest.png) |
| Matrix Hallway | Displaced Sphere |
| ![Matrix Hallway](docs/screenshots/matrix-hallway.png) | ![Displaced Sphere](docs/screenshots/displaced-sphere.png) |
| Merging Dots | Headroom Walls |
| ![Merging Dots](docs/screenshots/merging-dots.png) | ![Headroom Walls](docs/screenshots/headroom-walls.png) |

## Windows portable

Extract the entire Windows release ZIP and run **rewind-replay.exe**. Keep **libmpv-2.dll** and **libmpv-wrapper.dll** beside it. Create a desktop shortcut to the EXE; do not copy the EXE out of its folder.

Requires Windows 11 x64 and WebView2. Data lives in `%APPDATA%/local.kinema.media`, separate from Skrin. First-run setup can be skipped for music-only use.

## Features

- Patterns visualizers: Conway’s Game of Life with intact B3/S23 rules, optional music-driven pace/brightness, adjustable density/speed and reseeding; Pulse Dots fills the viewport with solid colored dots at the original size. Randomly assigned frequency bands drive each dot’s brightness, with optional frequency labels. Includes shared seasonal/album-art palettes and static, timer and per-song rotation.
- Dots palette maker: choose 2, 3 or 4 colors with pickers or hex fields; save named sets, edit or delete them. Saved sets work in Pulse Dots, Merging Dots and Game of Life, survive restarts, and are preserved when visualization settings are reset.
- Fireworks Dots launches rockets into glowing radial bursts and falling sparks on a configurable dot grid. Water Ripple Dots creates expanding, overlapping rings. Both share seasonal, album-art and saved palettes, with Ambient / Beat-driven / Both timing and 8–96 grid columns.

- Home keeps the title preview, Continue watching, Continue playing, Recent playlists, then five recent movies, TV shows, music albums and games/apps per row with See more. Continue playing ranks successful game/app launches by frequency and recency.
- Movies and TV use A–Z, Date added, Genre and Year released sorting buttons, remembered per collection. Genre sorting separates titles under genre headings.
- Save updates the queue’s source playlist; Save as creates a new playlist. Manage playlists offers rename and confirmed deletion. Save the music queue as a playlist; browse playlists in the music sidebar, sort A–Z or by creation date, and play, shuffle or queue them. Playlist artwork is a four-cover mosaic. Playlists and launch history are saved in library settings.

- Local movie/TV libraries, subtitles, watched/resume history, HDR and audio support inherited from Skrin.
- Music collections, artist/album pages, Artist / Album / Year / Genre / Song title browsing and shared collection defaults, queue and repeat.
- Auto/Manual Music Match with track comparison, MP3 tag editing, cached album/artist artwork and English biographies. Tag writes require Save.
- Full-screen music with artist/image slideshows, local muted video backgrounds, Butterchurn, spectrum analyzers, and Stereo X–Y, Orbit, Spiral, 3D helix, Rosette and Donut helix oscilloscopes with glow, trails, a dark green radial backdrop, full-screen grid and optional slow 3D rotation and adjustable crossfades between oscilloscope modes. Scale and zoom sliders are controller-accessible. Bouncing balls adds a screensaver with randomized wall-hit speeds and 12–24 second lifespans, renewing the last survivor before it fades. Wall hits split into two (25%), three (15%), four (10%), or do not split (50%); all balls share the selectable trace color. Splits restart lifespans and bounce counts; a ball dies on its third collision after two non-splitting bounces. A last-ball death gets an immediate replacement at the same wall. A Maximum balls slider sets the limit from 1–32, defaulting to 12.
- Movable, resizable, always-on-top music/video mini-players.
- Games/app launcher with platform groups and non-destructive box-art preview/cropping.
- PC, TV and Handheld modes. Handheld has larger controls and fixed 100% scaling in Settings → Playback.
- Xbox/Ally D-pad/stick navigation, A to select, B to return, LB/RB to switch primary tabs and keep the highlight there. LT/RT select the previous/next track, Y plays/pauses, and X toggles mute. In TV/Handheld mode, highlighting a primary tab opens it without pressing A/Enter. Bumpers leave dialogs alone.
- Upstream 0.21.1 features: seek thumbnails, subtitle timing correction, translated movie/TV details, extras, theme music, offline IMDb matching, proxy controls, protected credentials and reliability fixes.

## Library backups

Settings → Advanced → Safety copies offers database backup restore. Music-only and game-only libraries are included. Database copies contain collections, music records and shortcuts; artwork and actual media are separate files. Credentials are excluded.

Settings → Library → Move to a new computer exports watched history, corrected video matches, playlists and settings. This transfer file is not a complete artwork/media archive.

Upgrade safety copies are made before schema changes. The new fork uses schema 45; do not open its upgraded database with an older fork build.

## Build

Install Node.js 20+ (22 recommended), Rust, Microsoft C++ Build Tools and the Windows SDK.

```powershell
npm ci
npm run check
cargo test --manifest-path src-tauri/Cargo.toml --lib
npx tauri-plugin-libmpv-api setup-lib
npm run app:build -- -NoShortcut
```

The portable output is `dist-app`. Supply optional service credentials locally; never commit keys, tokens or `.env.local`. You can enter your own TMDB key in Settings. Builds without SIMKL/Trakt/OpenSubtitles application credentials leave those integrations unavailable.

Windows is the tested fork target. Upstream Linux/Android code is retained but this combined fork has not been validated on that hardware. Our separate experimental Android music build is not part of this release. HDMI-CEC passthrough is not implemented.

See [integration notes](docs/UPSTREAM-MERGE.md), [upstream history](docs/HISTORY.md), LICENSE, NOTICE.md, and BUTTERCHURN-LICENSES.txt.

Snow Dots and Rain Dots share the Dots grid, palettes and effect timing with Fireworks and Ripples. All seven Patterns share grid presets (Large/Medium/Fine/Dense) and custom columns, available in the visualizer panel and Settings.
Shared Dots motion speed (0.5x-2x) adjusts animation and fades across all seven modes without changing music playback.

Snow / Rain amount is shared and saved, 10%-300% (100% original amount). It adjusts initial fill, automatic precipitation and beat bursts; lowering it thins existing drops/flakes immediately. Available in the weather Visualizer panel and Settings > Visualizations.

Snow amount and Rain amount now save independently, both 10%-300%. Existing shared weather amount initializes both once. The weather panel shows the active effect’s slider; Settings shows both.

Windows controllers: direct XInput polling supports X-mode devices even when WebView2 does not expose them. Settings > Navigation & controls offers Automatic / Windows direct / Browser and detected-controller/last-input status. All connected controllers in the chosen input path are read; duplicate buttons are combined. Input remains focused-app-only.

Library title/sort rows now share a sticky blurred header attached below the main menu, with matching placement across Music, Movies, TV and Games. Handheld headers have safe horizontal padding and wrap sorting below the title/Queue row. Music adds controller-accessible artist/album/song hearts and a Favorites sidebar list; favorites save in the library database and library backups.

Oscilloscope > 3D waveform cube draws the triggered PCM waveform along all twelve independent edges, keeping the eight corners joined. Silent audio leaves a straight wireframe cube. Supports slow 3D rotation, fixed perspective with rotation off, color/glow/trails/grid/scale/zoom and existing crossfades and song/timer cycling.

Oscilloscope > 3D audio terrain adds a spectral wireframe landscape with Travel through / Rotate motion. It shares scope speed, 3D motion toggle, color, glow, scale, zoom, trails, transitions and rotation selection.
Cube corners breathe outward independently with eight smoothed frequency bands. Corner movement ranges 0%-200%; 0% keeps a rigid cube. All twelve waveform edges stay connected as corners move.

Cube animation now chooses Edge waveform (rigid corners, waveform on twelve edges) or Vertex pulse (straight edges, music-driven moving corners). Spiked icosahedron adds a rotating regular icosahedral core with twelve independently animated five-sided vertex spikes, driven by frequency bands. Spike amount is adjustable 0%-200%; silence retracts spikes to the original solid.

Cube vertex movement is now three times stronger at the same slider setting; Edge waveform stays rigid. The former spiked icosahedron is now Displaced sphere: a shared 642-vertex / 1280-triangle mesh with smooth spatial audio displacement, shaded facets and a front-facing wire overlay. Surface displacement reuses the saved amount; silence and 0% restore a round sphere.

Terrain travelling camera has fixed clearance above the maximum permitted music-driven peak, preventing flight into the mesh during loud/full-band passages without camera bobbing. Rotate view is unchanged.

Scale and Zoom now save per oscilloscope visualization. Cube Edge waveform/Vertex pulse and Terrain Travel/Rotate each have independent profiles too. Existing shared sizing initializes every profile without changing current appearance; horizontal waveform retains its smaller ranges. Manual, song and timer switches restore each saved size. Reset visualizations resets these profiles.

Art > Sticker collage layers randomly positioned/rotated images from the selected slideshow source on musical onsets. Transparent PNG cutouts are preserved. Beat-driven/Ambient/Both, size, bounded sticker count, interval, sensitivity and Clear collage are available. Blurred image adds saved Blur amount 0-80px in the panel and Settings, defaulting to the existing 40px.

Music playback bar now has a current-song favorite heart in normal and full-screen views, beside the cover/title. It shares saved state with song-list hearts and the Music Favorites sidebar. Keyboard/controller activation is supported; changing tracks updates the heart to that song.

The neutral app identifier is `local.kinema.media`. On first launch, a single older Kinema music library is copied automatically, including artwork, settings and backups. The original remains untouched as a safety copy. Cached artwork paths are repaired automatically to use the copied cache. If several old libraries are found, startup asks you to resolve the ambiguity rather than choosing one. Existing libraries in the new folder are never replaced.

Recent refinements: Twinkle Lights has a crisp-to-gently-soft edge control and independent light size. Music restores its queued songs, selected track, repeat mode, source playlist and playback position after restart, ready to resume paused. Copied album-cover and artist-art references resolve against the current application cache automatically.

Twinkle Lights also has a saved Depth slider: larger lights soften and smaller lights sharpen as depth increases. Zero keeps the uniform softness setting.
