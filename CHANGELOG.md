# Changelog

All notable changes to Sequence for Obsidian will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Native syntax highlighting in the Obsidian editor.
- Real-time syntax validation and diagnostics.
- Automatic diagram source formatting.
- Expanded SequenceDiagram.org syntax compatibility.
- Diagram templates.
- PDF export.
- TypeScript migration.
- Automated testing and CI/CD.
- Obsidian Community Plugins submission.

## [2.1.0] - 2026-11-30

### Added

- Native Obsidian autocomplete using the EditorSuggest API.
- Context-aware keyword suggestions inside seq code blocks.
- Participant name completion.
- Arrow syntax completion.
- Keyboard navigation in the live editor autocomplete.
- Context-aware autocomplete dropdown.
- Case-insensitive suggestion matching.
- Support for indented source lines.

### Changed

- Improved the live editor autocomplete engine.
- Updated autocomplete settings and descriptions.
- Improved suggestion rendering and styling.

### Fixed

- Autocomplete not available in the native Obsidian editor.
- Limited keyword detection in the live editor.
- Missing participant and arrow suggestions.

## [2.0.0] - 2026-11-30

### Added

- PNG image export.
- SVG vector image export.
- Copy PNG images to the clipboard.
- Copy diagram source to the clipboard.
- Persistent zoom settings.
- Dedicated plugin settings tab.
- Interactive live editor and diagram preview.
- Syntax-highlighted source panel.
- Basic keyword autocomplete.
- Additional sequence diagram syntax.
- Configurable PNG export resolution.
- Configurable export background.

### Changed

- Expanded the sequence diagram parser.
- Improved the rendering engine.
- Redesigned the diagram toolbar.
- Improved plugin data persistence.

## [1.2.0] - 2026-11-30

### Added

- Fullscreen diagram modal.
- Independent zoom controls in fullscreen mode.
- Fullscreen toolbar button.
- Keyboard and modal-based exit controls.

### Changed

- Improved large diagram navigation.
- Reused the interactive zoom engine in fullscreen mode.

## [1.1.0] - 2026-11-30

### Added

- Interactive zoom controls.
- Zoom in and zoom out.
- Zoom indicator.
- Fit-to-width functionality.
- Reset zoom.
- Ctrl or Cmd mouse-wheel zoom.
- Drag-to-pan navigation.
- Independent zoom for each diagram.
- Zoom range from 25% to 400%.

## [1.0.0] - 2026-11-30

### Added

- Initial version of Sequence for Obsidian.
- Support for fenced seq Markdown code blocks.
- Independent offline SVG rendering engine.
- Participant, actor, and database declarations.
- Synchronous and asynchronous messages.
- Self-referencing messages.
- Conditional fragments and loops.
- Activation and deactivation.
- Notes and automatic numbering.
- Dark and light theme integration.
- Syntax error reporting.

