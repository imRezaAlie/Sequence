# Sequence for Obsidian

![Version](https://img.shields.io/badge/version-2.1.0-blue)
![Obsidian](https://img.shields.io/badge/Obsidian-1.5.0%2B-7C3AED)
![Offline](https://img.shields.io/badge/rendering-offline-success)
![License](https://img.shields.io/badge/license-MIT-green)

**Create interactive sequence diagrams directly inside your Obsidian notes using plain text.**

Sequence is an Obsidian community-style plugin for documenting software architecture, API interactions, system integrations, and business workflows. It renders fenced `seq` code blocks as scalable SVG diagrams using a local rendering engine inspired by [SequenceDiagram.org](https://sequencediagram.org/).

[Installation](#installation) · [Quick start](#quick-start) · [Syntax](#supported-syntax) · [Settings](#settings) · [Limitations](#limitations)

## Features

- **Offline rendering:** no external rendering service or runtime dependencies to install.
- **Interactive diagrams:** zoom from 25% to 400%, fit to width, reset, mouse-wheel zoom, and drag to pan.
- **Fullscreen view:** inspect large diagrams in an independent Obsidian modal.
- **Image export:** download SVG or PNG and copy PNG images or diagram source to the clipboard.
- **Live editor:** edit source alongside a live diagram preview, with a separate syntax-highlighted source panel.
- **Autocomplete:** native Obsidian suggestions inside `seq` blocks and suggestions in the dedicated live editor for keywords, declared participants, and arrows.
- **Persistent preferences:** configurable default zoom, remembered zoom, export resolution, background, highlighting, and autocomplete.
- **Theme integration:** uses Obsidian theme variables for light and dark appearances.

## Installation

### Manual installation

1. Open the [GitHub Releases page](https://github.com/imRezaAlie/Sequence/releases) once a release is published.
2. Download `main.js`, `manifest.json`, and `styles.css` from the same release.
3. Create a folder named `sequence` inside your vault's `.obsidian/plugins/` directory.
4. Copy the three files into that folder.
5. Restart Obsidian and enable **Sequence** under **Settings → Community plugins**. If required, disable Restricted mode to enable manually installed plugins you trust.

```text
<Vault>/
└── .obsidian/
    └── plugins/
        └── sequence/
            ├── main.js
            ├── manifest.json
            └── styles.css
```

Minimum Obsidian version declared in the manifest: **1.5.0**. No npm installation or build step is required for the distributed JavaScript files. Mobile compatibility has not been independently verified.

## Quick start

Create a Markdown note and insert the following fenced code block:

````markdown
```seq
title User authentication
actor User
participant "Authentication API" as API
database DB

autonumber
User->API:Login request
activate API
API->DB:Find user
DB-->API:User record
alt Valid credentials
    API-->User:Access token
else Invalid credentials
    API-->User:Authentication failed
end
deactivate API
```
````

Switch to Reading View to see the rendered diagram. In the main editor, type `part` inside a `seq` block to trigger keyword suggestions. After declaring participants, try `User->` to suggest a recipient.

## Toolbar

| Control | Action |
| --- | --- |
| `−` / `+` | Decrease / increase zoom |
| `Fit` | Fit the diagram to the available width |
| `Reset` | Restore 100% zoom and reset scroll position |
| `⛶` | Open the fullscreen modal |
| `Edit` | Open the live editor and preview |
| `PNG` / `SVG` | Export the diagram as an image |
| `Copy image` | Copy a PNG image to the clipboard |
| `Copy source` | Copy the diagram text |

Use **Ctrl + mouse wheel** (or **Cmd + mouse wheel** where applicable) to zoom and click-drag to pan. In the live editor, use the arrow keys to navigate suggestions, Enter or Tab to accept, and Escape to dismiss them. Native editor shortcuts depend on Obsidian's suggestion interface.

## Supported syntax

| Category | Examples |
| --- | --- |
| Title | `title Order processing` |
| Participants | `participant API`, `rparticipant Service`, `actor User`, `database DB` |
| Aliases | `participant "Order API" as API` |
| Other participant types | `boundary`, `control`, `entity` |
| Messages | `A->B:Request`, `B-->A:Response`, `A->>B:Event` |
| Reverse / bidirectional | `A<-B:Reply`, `A<->B:Sync`, `A<-->B:Sync` |
| Self messages | `A->A:Validate` |
| Activation | `activate A`, `deactivate A`, `deactivateafter A` |
| Fragments | `alt`, `else`, `opt`, `loop`, `par`, `group`, `end` |
| Additional fragments | `break`, `critical`, `strict`, `seq`, `neg`, `assert`, `ignore`, `consider` |
| Notes | `note over A,B:Details`, `note left of A:Details` |
| Note variants | `box`, `rbox`, `abox` with note positioning syntax |
| Numbering | `autonumber`, `autonumber 10`, `autonumber off` |
| Layout | `bottomparticipants`, `space 2`, `divider Phase 2`, `participantspacing 20` |
| Appearance | `fontfamily monospace`, `lifelinestyle solid` |
| Comments / multiline labels | `# comment`, `// comment`, literal `\n` in labels |

Close each fragment with `end`. Unsupported or invalid syntax is reported by the parser; many errors include a line number.

## Live editor

Select **Edit** on a diagram or use the command palette to find **Open live diagram editor**. The dedicated editor provides a source pane, a live preview, a separate highlighted source panel, and autocomplete suggestions.

**Apply to note** is available when the original code block can be safely identified. If the original note has changed or the fence cannot be matched, copy the source and update the note manually.

## Settings

Open **Settings → Sequence**.

| Setting | Default |
| --- | --- |
| Default zoom | 100% |
| Remember zoom | Enabled |
| Export background | Enabled |
| PNG resolution multiplier | 2× |
| Syntax highlighting | Enabled |
| Autocomplete | Enabled |
| Clear remembered zoom | Manual action |

## Privacy

Diagram parsing and rendering take place locally. Sequence does not require an account, API key, or external rendering service. Preferences and remembered zoom values are stored in the plugin's local `data.json`. GitHub badges and documentation links are external resources, not runtime rendering dependencies.

## Limitations

- Sequence implements a subset of SequenceDiagram.org syntax, not a fully compatible clone. Some participant shapes and box variants share simplified visual representations.
- Syntax highlighting is currently a separate panel in the dedicated editor, not native highlighting in the main Markdown editor.
- Native autocomplete targets ordinary `seq` fenced blocks; nested Markdown structures may not be recognized.
- Zoom history is tied to note location and diagram source; moving or editing a block may reset remembered zoom.
- Image export and clipboard access depend on platform support. PNG download can be used if image clipboard access is unavailable.
- The maintainer has confirmed diagram rendering, zoom, fullscreen, and autocomplete in their Obsidian environment. Broader platform, export, and clipboard testing remains outstanding.
- This project is not currently claimed to be listed in the official Obsidian Community Plugins directory.

## Development and contributing

The current implementation consists of `main.js` (plugin, parser, renderer, and UI), `styles.css` (theme-aware styling), and `manifest.json` (plugin metadata).

Check JavaScript syntax before testing changes in a development vault:

```bash
node --check main.js
python3 -m json.tool manifest.json
```

Please report bugs through [GitHub Issues](https://github.com/imRezaAlie/Sequence/issues), including the Obsidian version, Sequence version, operating system, and a minimal reproducible `seq` block. Remove confidential information before posting examples.

## Roadmap

- Expand SequenceDiagram.org syntax coverage.
- Native Markdown editor syntax highlighting and real-time diagnostics.
- Automated parser and renderer tests.
- TypeScript migration and automated releases.
- Prepare for submission to the Obsidian Community Plugins directory.

## License

A distribution license has not yet been selected. See the repository's license information once available.

## Acknowledgments

- [Obsidian Developer Documentation](https://docs.obsidian.md/)
- [SequenceDiagram.org](https://sequencediagram.org/) for syntax inspiration

Sequence is an independent project and is not affiliated with Obsidian or SequenceDiagram.org.
