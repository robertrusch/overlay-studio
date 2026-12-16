# Overlay Studio

A local-first editor for titles, name badges, statistics and maps. All 30 templates support 16:9 and 9:16 at 25 fps. The 29 overlays run up to 10 seconds. The QLS Group film has its own chapter timeline.

## Open the editor

On a Mac with Python 3, double-click **Open Overlay Studio.command** in this folder. If the previous version is already running on port 8417, quit its server first or use a different port.

On any platform, run the following in this folder and open [localhost:8418](http://localhost:8418) in a current Chromium browser.

```sh
python3 -m http.server 8418 --bind 127.0.0.1
```

Opening the HTML file directly will prevent the browser from loading modules. All runtime libraries, the world map, preview landscape and encoder are included.

## Brand guidelines

Select **Brand guidelines** in the gallery or open the editor at `?template=brand`. Under **Content → Preview and export**, choose the complete 15.44-second film or a single chapter. The four chapters are Identity, Palette, Typography and Collage. Each fills the frame, with separate landscape and portrait layouts.

- The opening animates the QLS Group logo onto a blank Linen frame. Five solid panels sweep over the logo from the left, with Forest arriving last.
- Edit the two typed samples and three quick type cuts. All letters stay Deep Forest while the Magenta caret follows the text. The film ends on a 5.2-second collage at the original pace.
- Hide the hex codes or type guides, or click any collage thumbnail to replace it. Remove an upload to restore the bundled image. Uploaded images only last for the current session.
- **Motion** changes the pace and offers reduced motion. Use the chapter timeline to seek. **Sound** is off by default. Switch it on to include synchronised effects in video exports.
- The original logo outlines, colour references and application images come from QLS Group’s Corporate Visual Identity v3, pages 6–7, 11–17, 21 and 23–24. The PDF itself is unnecessary at runtime. The editor uses bundled Mackinac and the device’s Helvetica Neue, with Arial as a fallback.
- The chapter structure and motion in `brand-film.mjs` are adapted from [Remocn Brand Guidelines](https://remocn.dev/docs/templates/brand-guidelines). Retain [the MIT notice](Remocn-LICENSE.txt) with the code. The licence covers the Remocn code. QLS artwork and fonts retain their own rights.

## Make a clip

1. Mackinac Book, Medium, Bold and Extra Bold are bundled in WOFF2 format with matching italics. No Mackinac installation is needed. Helvetica Neue uses the copy on your device, with the existing sans-serif fallbacks if it is unavailable. Click the font indicator to check both families. Inter is for editor controls.
2. Hover over a template to sample its animation, or select it to play it on the stage. Star templates you use often. The two interactive maps preview on selection.
3. Use **Backdrop** to check positioning over an image or muted video on your computer. Local media stays in the page and is cleared when you reload. The preview landscape is an AI-generated still.
4. Drag the overlay on the preview to position it. Double-click to reset the offset. Use **Layout** for fine adjustments. Text templates size the eyebrow, title, subtitle, labels and headings separately. The smaller sizes follow the main size until you move their own slider, and **Reset template** links them again. In Callout, choose one of eight directions under Content, then set line length and the diagonal style. Map templates use their own geographic controls.
5. Try **Motion** to add movement to the entrance, change the exit, or adjust count easing on numeric templates. Drag the boundaries on the timeline to set In, Hold and Out. Times in the player are minutes, seconds and frames. Use Space to play and pause or the arrow keys to step when the page has focus. Use Ctrl or Command + Z to undo an edit and add Shift to redo.
6. **Presets** saves the current template settings. Saved settings and presets use the original local storage keys. They are specific to each browser profile and site address, including the port.
7. Leave the export background on **Transparent** for overlays. Use the background menu above the frame to include a solid colour, one of five brand patterns or an uploaded image in PNG and video. Safe guides stay outside the export.

## Stills and backgrounds

Select **Background** above the canvas (initially **Transparent**) and choose **Upload image**. Adjust Fill or Fit, zoom, position and darkness. Fit uses Deep Forest for any uncovered area. **Backdrop** below the frame remains preview-only. To use a local preview image in a finished design, open Backdrop again and choose **Include image in export**. Photos are per template and session. Upload again after a reload or when opening a saved preset.

Pause on the frame you want or click the Hold section. Use the arrow beside Export and choose **Current frame · PNG**.

## Pattern sweep

The five supplied SVGs are in the patterns folder. The editor uses their original paths, repeats and 45-degree rotation. Pick the colour, scale and sweep direction under Content and adjust the stagger and timing in Motion. For compositing in a video editor leave Background set to Transparent.

- **Transparent overlay** fades in the coloured shapes. Adjust opacity to keep the footage visible.
- **Faded edge** leaves one side clear. The arrow points towards the clear side. Try it on a still image or export the texture alone.
- **Full-colour transition** reaches the original two-tone pattern at full coverage. Put a cut anywhere inside Hold, then let the pattern sweep away.
- To put a fixed pattern behind text, choose any text template and select a brand pattern from the background menu.

## Sound effects

Every template starts silent. In **Properties → Sound**, choose **Enable & play** to preview the recommended mix. The speaker button beside the playback controls switches sound on or off for the selected template. The waveform under the timeline follows the current mix. Gallery previews, preview video audio and still image exports stay silent.

- Choose **Recommended**, **Soft**, **Mechanical** or **Punchy**. Choosing a mix resets the three layer overrides. Master sets the overall level. Reset mix restores the recommended mix at 80%.
- **Entrance**, **Movement** and **Exit** have separate levels. Use the play button on a row to hear it alone. Auto can combine multiple sounds. Replace it with any of the 21 clicks, impacts and sweeps, or choose Off. Exit follows Animate out in Motion.
- Cues follow animation timing, including Shape sentence punctuation and manual pauses, word or sentence timing, Focus list rows, count easing, map arrivals and the spinning city wheel. Tight groups of repeated hits are thinned to limit overlap.
- Sound choices are saved per template in this browser and in presets. Enabled clips carry the mix inside the exported video. There is no separate audio download.

The browser reads one local 48 kHz stereo bank on first use. The bank includes short edits of the supplied Trail recording and synthesised sounds. The original recording is not required to run the app. To regenerate the supplied assets, use Python with NumPy and SciPy and run `python3 tools/sound-bank.py path/to/Trail-Kinetic-Type-SFX.wav`. Run `node tools/sound-test.mjs` and `node tools/motion-test.mjs` from the project root to check the timing plans.

## Export

- **MOV** uses the original FFmpeg encoder and Apple-compatible ProRes 4444 alpha rewrite. The first MOV export loads about 30 MB of encoder data. When sound is enabled, a stereo PCM track is added after alpha correction.
- **WebM** uses VP9 and, when sound is enabled, stereo Opus. Support for transparency depends on the editing software.
- **Current frame** exports a full-resolution PNG at the current playhead position.

## Hosting and maintenance

Serve index.html, studio.css, sound.mjs, sound-bank.mjs, sound-bank.wav, mark.svg, fjord.webp, warehouse.webp, fonts/, patterns/, fulfilment-centres/, maps/ and vendor/ together over HTTPS or localhost. Preserve filenames including the four split FFmpeg WASM parts. The original GitHub Pages site publishes from main. Hosting a new copy at another address gives it separate browser storage.

The editor and templates live in index.html. The interface theme is in studio.css; bump the `?v=` on its link in index.html whenever it changes. Browser dependencies are bundled in vendor/studio. To refresh these bundles with npm installed, run `sh tools/rebuild.sh`. Third-party notices are included in vendor/studio. See the [Remotion licence](vendor/studio/Remotion-LICENSE.md) for company eligibility. Source for Mediabunny and the optional encoder modules is available from [Mediabunny 1.64.0](https://github.com/Vanilagy/mediabunny/tree/v1.64.0).

## Brand shapes

The brand's Magenta square, diamond and circle have slightly rounded corners everywhere they appear. Choose **Shapes** in the category menu for the three templates built around them.

- **Shape sentence** makes a sentence appear word by word, with a square, diamond or circle the size of a capital jumping to the end of each new word. It stays after the last word. Under Content, **Shape changes** can move it on to the next shape (square, diamond, circle) at each new sentence or at every word, as an instant swap or a quick morph. Under Motion, **Text appears** brings it in word by word or a whole sentence at a time, with its own timing. **Extra pause** adds a longer pause after each sentence when words appear one by one, and typing | in the text adds that pause anywhere. Put *asterisks* round the highlight. Under Motion, words can also rise, pop or be wiped in, and the shape can slide, hop or roll.
- **Focus list** steps through a big list of words. The word in the middle takes the focus colour and a shape marker that jumps to each new word. The marker can stay one shape or morph to the next (square, diamond, circle) as each word lands. The other words fade and blur. It starts with the group's 12 fulfilment centres and their photos from the website, bundled in fulfilment-centres/. Under Content, each word is a row: drag the handle to reorder, rename freely and the picture stays with its word, click the square to add or replace a picture, or the small × on it to remove the picture. A centre's name finds its own photo. Uploaded pictures stay for the current session only.
- **Shape transition** pops one shape in small, then grows the other two to cover the frame. Cut to the next shot during Hold, and the shapes shrink back. Magenta stays the small leading shape, so it never fills the frame.

Shapes are also an option in Changing word (before or after the word), Process steps (marker shape), Name badge (before the job title), Big number (before the label) and Chapter card (the number inside a shape).

## Fulfilment collection

Choose **Fulfilment** in the category menu to find Pattern sweep, Process steps, Changing word and Warehouse boundary. Sample locations, figures, labels and the AI-generated warehouse backdrop are illustrative.

- **Warehouse boundary** lets you load a reference image or video, then draw corners on the preview. Click the first point or Done to close. Edit points to adjust the shape. The outline uses fixed screen coordinates and does not track a moving building. Load the reference again after reopening a preset. Set the aspect ratio before tracing.
- **Changing word** accepts up to eight replacements, one row each: drag to reorder, or duplicate a row with its copy button. Adjust the interval in Motion. Portrait stacks the text. Under Style, choose Mackinac or Helvetica Neue. Under Layout, **Fits each word** makes the sentence glide left or right as a shorter or longer word comes in, so a centred line stays centred. **Longest word** keeps the phrase still. In Motion, the phrase can fade, rise or fade word by word, or be typed. Words can roll up or down, rise letter by letter, fade, blur or be typed.
