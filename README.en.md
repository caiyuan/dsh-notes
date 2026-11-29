# Notes for DeepSeek Harness

A DSH-native notes workspace available from the sidebar, using the host's type scale, tokens, controls, and interaction states.

[简体中文](https://github.com/caiyuan/dsh-notes/blob/main/README.md) ｜ **English**

![Notes panel with the folder list, pinned and recent notes, and the Markdown preview](https://raw.githubusercontent.com/caiyuan/dsh-notes/main/screenshots/notes-dark-hover.png)

Three panes as they appear inside DSH: folders on the left, the note list with pinned and recent notes, and the Markdown preview. Hovering a folder row reveals rename and delete; hovering a note row reveals its pin action.

## Install

Install it into a DSH profile — the CLI adds the package and activates its bundle layer in one step:

```bash
dsh plugin --profile web add @thinking-pub/dsh-notes
```

Use your own profile name instead of `web` when you run a different one (`dsh tui`, `dsh headless`, …). Restart DSH if it is already running; **Notes** then appears in the sidebar.

To work from a local checkout instead of the registry, point the profile at the directory:

```bash
dsh plugin --profile web add link:/absolute/path/to/dsh-notes
```

Remove it again with `dsh plugin --profile web remove @thinking-pub/dsh-notes`.

## Features

- Three-pane layout with draggable, persisted folder and list widths
- Folder creation, inline rename, drag-to-reorder, deletion with undo, and an aggregate All notes view
- Note creation, editing, pinning, moving, deletion, and undo
- Recently deleted: restore deleted notes or folders, or permanently remove them; it keeps the 50 most recent entries (or about 500k characters) so it cannot fill local storage
- Move a note by dragging it onto a folder
- Full-text search with match highlighting, quick creation from a search, and selection restoration
- Sort notes by modified date, created date, or title; pinned notes always stay on top
- Formatting toolbar with active format state for bold, italic, strikethrough, headings, lists, checklists, and quotes
- Markdown preview with clickable checklist items
- Find and jump between matches inside the current note
- Undo and redo for body edits and formatting actions
- Automatic list continuation, list-item indentation, and a focus mode that hides both side columns
- Responsive compact layout with a folder drawer and list/editor navigation
- Unified save status and action notices, with light and dark DSH theme support
- Automatic saving, including the final edit on panel close or page hide, and Chinese / English labels

## Use

Select **Notes** in the left sidebar. Use the compose button to create a note, or the folder-plus button to create a folder. Drag the narrow divider between columns to resize them; double-click it to reset. Drag a custom folder up or down to reorder the folder list; **All notes** stays first and **Recently deleted** stays last. Hover a custom folder to reveal rename and delete buttons (keyboard focus also reveals them; on touch devices they stay visible). Deleting a non-empty note or folder turns the delete button into a confirmation button; click it again to delete. **Undo** restores deleted notes or folders, and **Recently deleted** keeps deleted notes and folders for later restore or permanent removal.

The editor toolbar inserts common Markdown formatting without leaving the keyboard. **Preview** renders headings, lists, quotes, code, links, and clickable checklists. Press Enter in the title to jump into the body. Deleted notes or folders can be restored immediately with **Undo** while the notice is visible; its timer pauses during hover or keyboard focus. They also remain in **Recently deleted** until restored or permanently removed.

## Keyboard

- **Cmd/Ctrl + F**: find inside the current note when the editor is focused; otherwise focus note search.
- **Cmd/Ctrl + Alt + N**: create a note.
- **Cmd/Ctrl + Shift + F**: toggle focus mode; **Esc** exits it.
- **Cmd/Ctrl + Shift + P**: toggle editor preview.
- **Cmd/Ctrl + B / I / Shift + X**: bold, italic, or strikethrough.
- **Cmd/Ctrl + Z / Shift + Z**: undo or redo a body edit.
- **Enter / Shift+Enter** in the note find bar: next or previous match.
- **Up / Down / Home / End**: navigate note rows.
- **Tab / Shift + Tab**: indent or outdent a list item. On non-list lines, Tab keeps normal keyboard navigation.
- **Enter**: continue a list or checklist; press it on an empty item to end the list.

## Storage limitation

Notes and recently deleted items are stored only in the current browser's `localStorage`. They do not sync across browsers or devices. Clearing this site's browser data removes the notes, so this version is not a substitute for an external backup. Permanently deleting recently deleted items is the only way the plugin frees their storage.
