window.__ModuleLoader__.load({
  id: '@thinking-pub/dsh-notes',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;
    const PANEL_ID = 'notes';
    const NAMESPACE = 'dshNotes';
    const STORAGE_KEY = 'dsh-notes:workspace:v1';
    const UI_KEY = 'dsh-notes:selection:v1';
    const PREFS_KEY = 'dsh-notes:preferences:v1';
    const ALL_NOTES = 'all';
    const MAX_BODY_LENGTH = 200000;
    // 回收站会随每次保存整体写入 localStorage，必须设上限，否则删除大量长笔记会写满配额。
    const MAX_TRASH_ENTRIES = 50;
    const MAX_TRASH_CHARS = 500000;
    const DEFAULT_PREFERENCES = {
      folderWidth: 204,
      listWidth: 292,
      sort: 'updated',
      foldersVisible: true,
    };

    const en = {
      panel: 'Notes',
      allNotes: 'All notes',
      folders: 'Folders',
      defaultFolder: 'Notes',
      newFolder: 'New folder',
      folderName: 'Folder name',
      deleteFolder: 'Delete folder',
      confirmDeleteFolder: 'Delete “{name}” and its {count} notes? Click again to confirm.',
      renameFolder: 'Rename folder',
      folderRenamed: 'Folder renamed',
      renameInvalid: 'Folder was not renamed: enter a unique, non-empty name.',
      createInvalid: 'Folder was not created: that name is already in use.',
      resizeFolderPane: 'Resize folders pane',
      resizeListPane: 'Resize notes list',
      newNote: 'New note',
      newNoteTitle: 'New note (Ctrl/⌘+Alt+N)',
      search: 'Search notes',
      clearSearch: 'Clear search',
      noteCount: '{count} notes',
      noteCountOne: '1 note',
      untitled: 'New note',
      noBody: 'No additional text',
      pinned: 'Pinned',
      others: 'Notes',
      pin: 'Pin note',
      unpin: 'Unpin note',
      delete: 'Delete note',
      deletedFolder: 'Folder “{name}” moved to Recently deleted',
      deletedFolderNotes: 'Folder “{name}” and its {count} notes moved to Recently deleted',
      confirmDeleteNote: 'Delete “{title}” and its content? Click again to confirm.',
      recentlyDeleted: 'Recently deleted',
      trashDescription: 'Deleted notes and folders stay here until you restore or permanently delete them.',
      trashEmpty: 'Recently deleted is empty',
      trashEmptyBody: 'Deleted notes and folders will appear here.',
      trashNoteMeta: 'Note · {folder} · Deleted {date}',
      trashFolderMeta: 'Folder · {count} · Deleted {date}',
      restore: 'Restore',
      restoredNote: 'Note restored',
      restoredFolder: 'Folder restored',
      deletePermanently: 'Delete permanently',
      confirmPermanentDelete: 'Click again to permanently delete',
      emptyTrash: 'Empty recently deleted',
      confirmEmptyTrash: 'Click again to permanently delete everything',
      trashEmptied: 'Recently deleted emptied',
      permanentlyDeleted: 'Permanently deleted',
      closeTrash: 'Close recently deleted',
      sortBy: 'Sort notes',
      sortUpdated: 'Date modified',
      sortCreated: 'Date created',
      sortTitle: 'Title',
      movedToFolder: 'Moved to “{name}”',
      newFromSearch: 'Create a note for “{query}”',
      titlePlaceholder: 'Title',
      bodyPlaceholder: 'Start writing…',
      formatting: 'Formatting',
      undoEdit: 'Undo edit (Ctrl/⌘+Z)',
      redoEdit: 'Redo edit (Ctrl/⌘+Shift+Z)',
      noteSearch: 'Find in note',
      noteSearchPlaceholder: 'Find in note',
      nextMatch: 'Next match',
      previousMatch: 'Previous match',
      closeNoteSearch: 'Close find',
      matchCount: '{current} of {total}',
      bold: 'Bold (Ctrl/⌘+B)',
      italic: 'Italic (Ctrl/⌘+I)',
      strikethrough: 'Strikethrough (Ctrl/⌘+Shift+X)',
      heading: 'Heading 2',
      bulletedList: 'Bulleted list',
      numberedList: 'Numbered list',
      checklist: 'Checklist',
      quote: 'Quote',
      preview: 'Preview',
      edit: 'Edit',
      previewEmpty: 'Nothing to preview yet.',
      focusMode: 'Focus mode (Ctrl/⌘+Shift+F)',
      exitFocusMode: 'Exit focus mode (Esc)',
      saved: 'Saved',
      saving: 'Saving…',
      saveError: 'Could not save. Check browser storage.',
      loadErrorTitle: 'Notes could not be opened',
      loadErrorBody: 'The saved browser data could not be read. It has not been overwritten. Retry before editing your notes.',
      retry: 'Retry',
      deleted: 'Note moved to Recently deleted',
      undo: 'Undo',
      emptyTitle: 'No note selected',
      emptyBody: 'Choose a note or create a new one.',
      noResults: 'No results',
      noResultsBody: 'Try a different search.',
      noNotes: 'No notes yet',
      noNotesBody: 'Create your first note to get started.',
      showFolders: 'Show folders',
      hideFolders: 'Hide folders',
      backToList: 'Back to notes',
      welcomeTitle: 'Welcome to Notes',
      welcomeBody: 'A quiet place for your ideas, plans, and everything in between.\n\nCreate folders to stay organized, pin important notes, and find anything with search. Your edits save automatically in this browser.',
      characters: '{count} characters',
      characterOne: '1 character',
      'time.locale': 'en-US',
    };

    const zh = {
      panel: '备忘录',
      allNotes: '所有备忘录',
      folders: '文件夹',
      defaultFolder: '备忘录',
      newFolder: '新建文件夹',
      folderName: '文件夹名称',
      deleteFolder: '删除文件夹',
      confirmDeleteFolder: '再次点击以删除“{name}”及其中的 {count} 条备忘录。',
      renameFolder: '重命名文件夹',
      folderRenamed: '文件夹已重命名',
      renameInvalid: '未重命名：请输入非空且不重复的名称。',
      createInvalid: '未新建：该文件夹名称已存在。',
      resizeFolderPane: '调整文件夹栏宽度',
      resizeListPane: '调整备忘录列表宽度',
      newNote: '新建备忘录',
      newNoteTitle: '新建备忘录（Ctrl/⌘+Alt+N）',
      search: '搜索备忘录',
      clearSearch: '清除搜索',
      noteCount: '{count} 条备忘录',
      noteCountOne: '1 条备忘录',
      untitled: '新建备忘录',
      noBody: '无附加文字',
      pinned: '置顶',
      others: '备忘录',
      pin: '置顶备忘录',
      unpin: '取消置顶',
      delete: '删除备忘录',
      deletedFolder: '文件夹“{name}”已移到最近删除',
      deletedFolderNotes: '文件夹“{name}”及其中的 {count} 条备忘录已移到最近删除',
      confirmDeleteNote: '再次点击以删除“{title}”及其内容。',
      recentlyDeleted: '最近删除',
      trashDescription: '删除的备忘录和文件夹会保留在这里，你可以随时恢复或彻底删除。',
      trashEmpty: '最近删除中没有内容',
      trashEmptyBody: '删除的备忘录和文件夹会显示在这里。',
      trashNoteMeta: '备忘录 · {folder} · 删除于 {date}',
      trashFolderMeta: '文件夹 · {count} · 删除于 {date}',
      restore: '恢复',
      restoredNote: '备忘录已恢复',
      restoredFolder: '文件夹已恢复',
      deletePermanently: '彻底删除',
      confirmPermanentDelete: '再次点击彻底删除',
      emptyTrash: '清空最近删除',
      confirmEmptyTrash: '再次点击清空最近删除',
      trashEmptied: '最近删除已清空',
      permanentlyDeleted: '已彻底删除',
      closeTrash: '关闭最近删除',
      sortBy: '排序备忘录',
      sortUpdated: '修改日期',
      sortCreated: '创建日期',
      sortTitle: '标题',
      movedToFolder: '已移动到“{name}”',
      newFromSearch: '以“{query}”新建备忘录',
      titlePlaceholder: '标题',
      bodyPlaceholder: '开始书写…',
      formatting: '格式',
      undoEdit: '撤销编辑（Ctrl/⌘+Z）',
      redoEdit: '重做编辑（Ctrl/⌘+Shift+Z）',
      noteSearch: '在备忘录中查找',
      noteSearchPlaceholder: '在当前备忘录中查找',
      nextMatch: '下一个匹配',
      previousMatch: '上一个匹配',
      closeNoteSearch: '关闭查找',
      matchCount: '第 {current} / {total} 项',
      bold: '粗体（Ctrl/⌘+B）',
      italic: '斜体（Ctrl/⌘+I）',
      strikethrough: '删除线（Ctrl/⌘+Shift+X）',
      heading: '二级标题',
      bulletedList: '项目符号列表',
      numberedList: '编号列表',
      checklist: '检查清单',
      quote: '引用',
      preview: '预览',
      edit: '编辑',
      previewEmpty: '暂无可预览的内容。',
      focusMode: '专注模式（Ctrl/⌘+Shift+F）',
      exitFocusMode: '退出专注模式（Esc）',
      saved: '已存储',
      saving: '正在存储…',
      saveError: '无法存储，请检查浏览器存储空间。',
      loadErrorTitle: '无法打开备忘录',
      loadErrorBody: '无法读取浏览器中保存的数据，原始内容尚未被覆盖。请重试，恢复读取后再编辑。',
      retry: '重试',
      deleted: '备忘录已移到最近删除',
      undo: '撤销',
      emptyTitle: '没有所选备忘录',
      emptyBody: '选择一条备忘录，或新建一条。',
      noResults: '未找到结果',
      noResultsBody: '请尝试其他搜索内容。',
      noNotes: '还没有备忘录',
      noNotesBody: '新建第一条备忘录，记录此刻的想法。',
      showFolders: '显示文件夹',
      hideFolders: '隐藏文件夹',
      backToList: '返回备忘录列表',
      welcomeTitle: '欢迎使用备忘录',
      welcomeBody: '在这里记录灵感、计划，以及值得留下的一切。\n\n你可以创建文件夹整理内容，置顶重要的备忘录，或通过搜索快速找到记录。编辑内容会自动保存在当前浏览器中。',
      characters: '{count} 个字符',
      characterOne: '1 个字符',
      'time.locale': 'zh-CN',
    };

    function makeId(prefix) {
      const id = globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function'
        ? globalThis.crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      return `${prefix}-${id}`;
    }

    function initialWorkspace(t) {
      const now = new Date().toISOString();
      const folderId = 'folder-notes';
      const noteId = 'note-welcome';
      return {
        folders: [{ id: folderId, name: t('defaultFolder'), createdAt: now }],
        notes: [{
          id: noteId,
          folderId,
          title: t('welcomeTitle'),
          body: t('welcomeBody'),
          createdAt: now,
          updatedAt: now,
          pinned: false,
        }],
        folderId: ALL_NOTES,
        selectedId: noteId,
        trash: [],
        loadError: false,
      };
    }

    function validDate(value, fallback) {
      return typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : fallback;
    }

    // 保留最近的回收站条目，超出条数或体积上限时淘汰最旧的（始终至少保留一条）。
    function trimTrash(trash) {
      const kept = [];
      let size = 0;
      for (const entry of trash) {
        if (kept.length >= MAX_TRASH_ENTRIES) break;
        const entrySize = JSON.stringify(entry).length;
        if (kept.length > 0 && size + entrySize > MAX_TRASH_CHARS) break;
        kept.push(entry);
        size += entrySize;
      }
      return kept;
    }

    // 主笔记与回收站笔记共用的字段清洗；folderId 由调用方按各自规则补齐。
    function normalizeNoteFields(note, now) {
      const createdAt = validDate(note.createdAt, now);
      return {
        id: note.id,
        title: typeof note.title === 'string' ? note.title.slice(0, 500) : '',
        body: typeof note.body === 'string' ? note.body.slice(0, MAX_BODY_LENGTH) : '',
        createdAt,
        updatedAt: validDate(note.updatedAt, createdAt),
        pinned: note.pinned === true,
      };
    }

    function normalizeTrashNote(note, now, folderId) {
      if (!note || typeof note.id !== 'string' || !note.id) return null;
      return {
        ...normalizeNoteFields(note, now),
        folderId: typeof folderId === 'string'
          ? folderId
          : (typeof note.folderId === 'string' ? note.folderId : ''),
      };
    }

    function normalizeWorkspace(raw, t) {
      const fallback = initialWorkspace(t);
      if (!raw || (raw.version !== 1 && raw.version !== 2) || !Array.isArray(raw.folders) || !Array.isArray(raw.notes)) return null;
      const now = new Date().toISOString();
      const seenFolders = new Set();
      const folders = raw.folders.reduce((result, folder) => {
        if (!folder || typeof folder.id !== 'string' || !folder.id || seenFolders.has(folder.id)) return result;
        const name = typeof folder.name === 'string' ? folder.name.trim().slice(0, 80) : '';
        if (!name) return result;
        seenFolders.add(folder.id);
        result.push({ id: folder.id, name, createdAt: validDate(folder.createdAt, now) });
        return result;
      }, []);
      if (folders.length === 0) folders.push(...fallback.folders);
      const folderIds = new Set(folders.map(folder => folder.id));
      const seenNotes = new Set();
      const notes = raw.notes.reduce((result, note) => {
        if (!note || typeof note.id !== 'string' || !note.id || seenNotes.has(note.id)) return result;
        seenNotes.add(note.id);
        result.push({
          ...normalizeNoteFields(note, now),
          folderId: folderIds.has(note.folderId) ? note.folderId : folders[0].id,
        });
        return result;
      }, []);
      const folderNames = new Map(folders.map(folder => [folder.id, folder.name]));
      const seenTrash = new Set();
      const trash = (Array.isArray(raw.trash) ? raw.trash : []).reduce((result, entry) => {
        if (!entry || typeof entry.id !== 'string' || !entry.id || seenTrash.has(entry.id)) return result;
        if (entry.kind !== 'note' && entry.kind !== 'folder') return result;
        const deletedAt = validDate(entry.deletedAt, now);
        if (entry.kind === 'note') {
          const note = normalizeTrashNote(entry.note, now);
          if (!note) return result;
          seenTrash.add(entry.id);
          result.push({
            id: entry.id,
            kind: 'note',
            deletedAt,
            note,
            folderName: typeof entry.folderName === 'string' && entry.folderName.trim()
              ? entry.folderName.trim().slice(0, 80)
              : folderNames.get(note.folderId) || '',
          });
          return result;
        }
        const sourceFolder = entry.folder;
        const name = sourceFolder && typeof sourceFolder.name === 'string' ? sourceFolder.name.trim().slice(0, 80) : '';
        if (!sourceFolder || typeof sourceFolder.id !== 'string' || !sourceFolder.id || !name) return result;
        const seenIds = new Set();
        const trashedNotes = (Array.isArray(entry.notes) ? entry.notes : []).reduce((notesResult, sourceNote) => {
          if (sourceNote && typeof sourceNote.id === 'string' && seenIds.has(sourceNote.id)) return notesResult;
          const note = normalizeTrashNote(sourceNote, now, sourceFolder.id);
          if (!note) return notesResult;
          seenIds.add(note.id);
          notesResult.push(note);
          return notesResult;
        }, []);
        seenTrash.add(entry.id);
        result.push({
          id: entry.id,
          kind: 'folder',
          deletedAt,
          folder: { id: sourceFolder.id, name, createdAt: validDate(sourceFolder.createdAt, now) },
          notes: trashedNotes,
        });
        return result;
      }, []);
      return { folders, notes, folderId: ALL_NOTES, selectedId: notes[0] ? notes[0].id : null, trash: trimTrash(trash), loadError: false };
    }

    function loadWorkspace(t) {
      let saved;
      try {
        saved = window.localStorage.getItem(STORAGE_KEY);
      } catch (_error) {
        return { ...initialWorkspace(t), loadError: true };
      }
      let workspace;
      if (saved === null) {
        workspace = initialWorkspace(t);
      } else {
        try {
          workspace = normalizeWorkspace(JSON.parse(saved), t);
        } catch (_error) {
          workspace = null;
        }
        if (!workspace) return { ...initialWorkspace(t), loadError: true };
      }
      // A damaged selection is disposable UI state and must never invalidate notes.
      const selection = readStoredJSON(UI_KEY);
      if (selection && (selection.folderId === ALL_NOTES || workspace.folders.some(folder => folder.id === selection.folderId))) {
        workspace.folderId = selection.folderId;
      }
      if (selection && workspace.notes.some(note => note.id === selection.selectedId)) {
        workspace.selectedId = selection.selectedId;
      } else {
        workspace.selectedId = null;
      }
      return workspace;
    }

    function readStoredJSON(key) {
      try { return JSON.parse(window.localStorage.getItem(key) || 'null'); }
      catch (_error) { return null; }
    }

    function loadPreferences() {
      const raw = readStoredJSON(PREFS_KEY);
      const clamp = (value, minimum, maximum, fallback) => typeof value === 'number' && Number.isFinite(value)
        ? Math.min(maximum, Math.max(minimum, value))
        : fallback;
      return {
        folderWidth: clamp(raw && raw.folderWidth, 150, 300, DEFAULT_PREFERENCES.folderWidth),
        listWidth: clamp(raw && raw.listWidth, 220, 420, DEFAULT_PREFERENCES.listWidth),
        sort: raw && ['updated', 'created', 'title'].includes(raw.sort) ? raw.sort : DEFAULT_PREFERENCES.sort,
        foldersVisible: raw && typeof raw.foldersVisible === 'boolean' ? raw.foldersVisible : DEFAULT_PREFERENCES.foldersVisible,
      };
    }

    function sortNotes(notes, sort = 'updated', locale = 'en') {
      const compare = {
        updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
        created: (a, b) => b.createdAt.localeCompare(a.createdAt),
        title: (a, b) => (a.title.trim() || markdownToPlainText(a.body).trim())
          .localeCompare(b.title.trim() || markdownToPlainText(b.body).trim(), locale),
      }[sort] || null;
      return [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || (compare ? compare(a, b) : 0));
    }

    function highlightMatches(value, query, keyPrefix = 'match') {
      const needle = query.trim();
      if (!needle) return value;
      const source = String(value);
      const lowerSource = source.toLocaleLowerCase();
      const lowerNeedle = needle.toLocaleLowerCase();
      const nodes = [];
      let cursor = 0;
      let match = lowerSource.indexOf(lowerNeedle, cursor);
      while (match !== -1) {
        if (match > cursor) nodes.push(source.slice(cursor, match));
        nodes.push(h('mark', { key: `${keyPrefix}-${match}`, className: 'dsh-notes-search-mark' },
          source.slice(match, match + needle.length)));
        cursor = match + needle.length;
        match = lowerSource.indexOf(lowerNeedle, cursor);
      }
      if (cursor < source.length) nodes.push(source.slice(cursor));
      return nodes;
    }

    function isComposingEvent(event) {
      return Boolean(event.isComposing === true
        || (event.nativeEvent && event.nativeEvent.isComposing === true)
        || event.keyCode === 229
        || (event.nativeEvent && event.nativeEvent.keyCode === 229));
    }

    // 抽屉与弹层共用的 Tab 焦点循环；container 与选择器由调用方决定。
    function trapFocus(event, container, selector) {
      const focusable = [...container.querySelectorAll(selector)];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function markdownToPlainText(value) {
      return value
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/^\s{0,3}#{1,6}\s+/gm, '')
        .replace(/^\s*(?:>\s?)+/gm, '')
        .replace(/^\s*(?:[-*]|\d+\.)\s+(?:\[[ xX]\]\s+)?/gm, '')
        .replace(/[*_~`]/g, '');
    }

    function noteTitle(note, t) {
      return note.title.trim() || markdownToPlainText(note.body).trim().split(/\r?\n/, 1)[0].trim() || t('untitled');
    }

    function notePreview(note, t) {
      const body = markdownToPlainText(note.body).trim();
      if (!body) return t('noBody');
      const lines = body.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
      const preview = note.title.trim() ? lines.join(' ') : lines.slice(1).join(' ');
      return preview || t('noBody');
    }

    // 行内强调的规范形态（可与其它强调叠加）
    const INLINE_EMPHASIS = [
      { marker: '***', bold: true, italic: true, strike: false },
      { marker: '**', bold: true, italic: false, strike: false },
      { marker: '*', bold: false, italic: true, strike: false },
      { marker: '~~', bold: false, italic: false, strike: true },
    ];

    // 判断光标处文字当前处于哪些强调状态，并把选区扩展到标记之外。
    function detectEmphasis(value, start, end) {
      const selected = value.slice(start, end);
      for (const form of INLINE_EMPHASIS) {
        const length = form.marker.length;
        if (selected.length < length * 2) continue;
        if (!selected.startsWith(form.marker) || !selected.endsWith(form.marker)) continue;
        const inner = selected.slice(length, -length);
        if (!inner || inner.includes(form.marker)) continue;
        return { bold: form.bold, italic: form.italic, strike: form.strike, from: start, to: end, inner };
      }
      for (const form of INLINE_EMPHASIS) {
        const length = form.marker.length;
        if (start < length || end + length > value.length) continue;
        if (value.slice(start - length, start) !== form.marker) continue;
        if (value.slice(end, end + length) !== form.marker) continue;
        // 单字符标记不能是更长连续串的一部分（避免把 ** 当成两层 *）
        if (length === 1) {
          const char = form.marker;
          if (value[start - 2] === char || value[end + 1] === char) continue;
        }
        return { bold: form.bold, italic: form.italic, strike: form.strike, from: start - length, to: end + length, inner: selected };
      }
      return { bold: false, italic: false, strike: false, from: start, to: end, inner: selected };
    }

    function formatInlineSelection(value, start, end, marker) {
      const kind = marker === '**' ? 'bold' : marker === '*' ? 'italic' : 'strike';
      const state = detectEmphasis(value, start, end);
      const next = { bold: state.bold, italic: state.italic, strike: state.strike };
      next[kind] = !next[kind];
      const open = `${next.bold ? '**' : ''}${next.italic ? '*' : ''}${next.strike ? '~~' : ''}`;
      const close = `${next.strike ? '~~' : ''}${next.italic ? '*' : ''}${next.bold ? '**' : ''}`;
      if (state.inner === '') {
        // 空选区：插入一对标记并把光标放在中间
        const insert = `${open}${close}`;
        return {
          value: `${value.slice(0, start)}${insert}${value.slice(end)}`,
          selectionStart: start + open.length,
          selectionEnd: start + open.length,
        };
      }
      // 多行选区按行分别包裹：跨换行的标记不会被预览识别
      const segments = state.inner.split('\n');
      const body = segments.map(line => (line.trim() === '' ? line : `${open}${line}${close}`)).join('\n');
      const hasContent = segments.some(line => line.trim() !== '');
      return {
        value: `${value.slice(0, state.from)}${body}${value.slice(state.to)}`,
        selectionStart: state.from + (hasContent ? open.length : 0),
        selectionEnd: state.from + body.length - (hasContent ? close.length : 0),
      };
    }

    function formatLineSelection(value, start, end, kind) {
      const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      let lineEnd;
      if (end > lineStart && value[end - 1] === '\n') lineEnd = end - 1;
      else {
        lineEnd = value.indexOf('\n', end);
        if (lineEnd === -1) lineEnd = value.length;
      }
      const lines = value.slice(lineStart, lineEnd).split('\n');
      const markerFor = {
        heading: /^\s*#{1,6}\s+/, bullet: /^\s*[-*]\s+(?!\[[ xX]\]\s+)/,
        numbered: /^\s*\d+\.\s+/, checklist: /^\s*[-*]\s+\[[ xX]\]\s+/, quote: /^\s*>\s?/,
      };
      const marker = markerFor[kind] || markerFor.bullet;
      const populated = lines.filter(line => line.trim() !== '');
      const active = populated.length > 0 && populated.every(line => marker.test(line));
      let sequence = 1;
      const nextLines = lines.map(line => {
        if (line.trim() === '') return line;
        const indent = (line.match(/^\s*/) || [''])[0];
        const content = line.slice(indent.length).replace(/^(?:#{1,6}\s+|>\s?|(?:[-*]|\d+\.)\s+(?:\[[ xX]\]\s+)?)/, '');
        if (active) return `${indent}${content}`;
        if (kind === 'heading') return `${indent}## ${content}`;
        if (kind === 'numbered') return `${indent}${sequence++}. ${content}`;
        if (kind === 'checklist') return `${indent}- [ ] ${content}`;
        if (kind === 'quote') return `${indent}> ${content}`;
        return `${indent}- ${content}`;
      });
      const nextBlock = nextLines.join('\n');
      const caret = lineStart + nextBlock.length;
      return { value: `${value.slice(0, lineStart)}${nextBlock}${value.slice(lineEnd)}`, selectionStart: caret, selectionEnd: caret };
    }

    function renderInlineMarkdown(text, keyPrefix, depth = 0) {
      // `***x***` 必须排在 `**x**` 之前，才能识别粗体+斜体组合。
      const pattern = /(\*\*\*[^*\n]+\*\*\*|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|\*[^*\n]+\*|_[^_\n]+_)/g;
      const nodes = [];
      let lastIndex = 0;
      let match;
      // 内层允许再嵌套一层强调（如 **~~删除线~~**），最多两层，避免病态输入递归过深。
      const nested = (raw, key) => (depth >= 2 ? [raw] : renderInlineMarkdown(raw, key, depth + 1));
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
        const token = match[0];
        const key = `${keyPrefix}-${match.index}`;
        if (token.startsWith('***')) {
          nodes.push(h('strong', { key }, h('em', { key: `${key}-em` }, ...nested(token.slice(3, -3), `${key}-bi`))));
        } else if (token.startsWith('**') || token.startsWith('__')) {
          nodes.push(h('strong', { key }, ...nested(token.slice(2, -2), `${key}-b`)));
        } else if (token.startsWith('~~')) {
          nodes.push(h('del', { key }, ...nested(token.slice(2, -2), `${key}-s`)));
        } else if (token.startsWith('`')) {
          nodes.push(h('code', { key, className: 'dsh-notes-inline-code' }, token.slice(1, -1)));
        } else if (token.startsWith('[')) {
          const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
          const href = link ? link[2] : '';
          nodes.push(link && /^(https?:\/\/|mailto:)/i.test(href)
            ? h('a', { key, href, target: '_blank', rel: 'noreferrer noopener' }, link[1])
            : token);
        } else {
          nodes.push(h('em', { key }, ...nested(token.slice(1, -1), `${key}-e`)));
        }
        lastIndex = match.index + token.length;
      }
      if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
      return nodes;
    }

    function MarkdownPreview({ text, t, onToggleTodo }) {
      if (!text.trim()) return h('p', { className: 'dsh-notes-preview-empty' }, t('previewEmpty'));
      const lines = text.split(/\r?\n/);
      const blocks = [];
      let index = 0;
      let key = 0;
      const startsBlock = line => /^\s*(#{1,6}\s+|>\s?|[-*]\s+|\d+\.\s+|```|---+\s*$)/.test(line);
      while (index < lines.length) {
        const line = lines[index];
        if (line.trim() === '') { index++; continue; }
        if (/^\s*```/.test(line)) {
          const code = [];
          index++;
          while (index < lines.length && !/^\s*```/.test(lines[index])) code.push(lines[index++]);
          index++;
          blocks.push(h('pre', { key: key++ }, h('code', null, code.join('\n'))));
          continue;
        }
        const heading = /^\s*(#{1,6})\s+(.*)$/.exec(line);
        if (heading) {
          const level = Math.min(heading[1].length, 4);
          blocks.push(h(`h${level}`, { key: key++ }, renderInlineMarkdown(heading[2], `h-${key}`)));
          index++;
          continue;
        }
        if (/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)) {
          blocks.push(h('hr', { key: key++ }));
          index++;
          continue;
        }
        if (/^\s*[-*]\s+\[[ xX]\]\s+/.test(line)) {
          const items = [];
          while (index < lines.length) {
            const item = /^\s*[-*]\s+\[([ xX])\]\s+(.*)$/.exec(lines[index]);
            if (!item) break;
            const checked = item[1].toLowerCase() === 'x';
            const lineIndex = index;
            items.push(h('div', { key: `task-${lineIndex}`, className: `dsh-notes-task-row ${checked ? 'is-checked' : ''}` },
              h('button', {
                type: 'button', role: 'checkbox', 'aria-checked': checked,
                'aria-label': `${t('checklist')}: ${item[2]}`,
                className: 'dsh-notes-task-check', onClick: () => onToggleTodo && onToggleTodo(lineIndex),
              }, checked ? h(Icon, { name: 'check', size: 12 }) : null),
              h('span', null, renderInlineMarkdown(item[2], `task-${lineIndex}`))));
            index++;
          }
          blocks.push(h('div', { key: key++, className: 'dsh-notes-task-list' }, items));
          continue;
        }
        if (/^\s*[-*]\s+/.test(line)) {
          const items = [];
          while (index < lines.length) {
            const item = /^\s*[-*]\s+(.*)$/.exec(lines[index]);
            if (!item) break;
            items.push(h('li', { key: `ul-${index}` }, renderInlineMarkdown(item[1], `ul-${index}`)));
            index++;
          }
          blocks.push(h('ul', { key: key++ }, items));
          continue;
        }
        if (/^\s*\d+\.\s+/.test(line)) {
          const items = [];
          while (index < lines.length) {
            const item = /^\s*\d+\.\s+(.*)$/.exec(lines[index]);
            if (!item) break;
            items.push(h('li', { key: `ol-${index}` }, renderInlineMarkdown(item[1], `ol-${index}`)));
            index++;
          }
          blocks.push(h('ol', { key: key++ }, items));
          continue;
        }
        if (/^\s*>\s?/.test(line)) {
          const quoted = [];
          while (index < lines.length) {
            const item = /^\s*>\s?(.*)$/.exec(lines[index]);
            if (!item) break;
            quoted.push(item[1]);
            index++;
          }
          blocks.push(h('blockquote', { key: key++ },
            quoted.map((value, quoteIndex) => h('p', { key: `quote-${quoteIndex}` }, renderInlineMarkdown(value, `quote-${quoteIndex}`)))));
          continue;
        }
        const paragraph = [];
        while (index < lines.length && lines[index].trim() !== '' && !startsBlock(lines[index])) {
          paragraph.push(lines[index++]);
        }
        // Always consume a line here so an unrecognized block start cannot stall the parser.
        if (paragraph.length === 0) paragraph.push(lines[index++]);
        const content = [];
        paragraph.forEach((value, paragraphIndex) => {
          if (paragraphIndex > 0) content.push(h('br', { key: `br-${paragraphIndex}` }));
          content.push(...renderInlineMarkdown(value, `p-${key}-${paragraphIndex}`));
        });
        blocks.push(h('p', { key: key++ }, content));
      }
      return h('div', { className: 'dsh-notes-preview-content' }, blocks);
    }

    function findMatchOffsets(value, query) {
      const needle = query.trim();
      if (!needle) return [];
      const source = String(value).toLocaleLowerCase();
      const target = needle.toLocaleLowerCase();
      const offsets = [];
      let cursor = 0;
      let match = source.indexOf(target, cursor);
      while (match !== -1) {
        offsets.push(match);
        cursor = match + target.length;
        match = source.indexOf(target, cursor);
      }
      return offsets;
    }

    function activeInlineMarker(value, start, end, marker) {
      const selected = value.slice(start, end);
      if (selected.length >= marker.length * 2 && selected.startsWith(marker) && selected.endsWith(marker)) return true;
      const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      let lineEnd = value.indexOf('\n', start);
      if (lineEnd === -1) lineEnd = value.length;
      const line = value.slice(lineStart, lineEnd);
      const offset = start - lineStart;
      // `*` / `_` 会出现在 `**bold**` 这类成对标记里：跳过属于更长连续串的位置，
      // 否则光标停在两个星号之间时会误判成斜体。
      const single = marker.length === 1;
      const findMarker = from => {
        let index = line.indexOf(marker, from);
        while (index !== -1 && single && (line[index - 1] === marker || line[index + 1] === marker)) {
          index = line.indexOf(marker, index + 1);
        }
        return index;
      };
      let from = 0;
      let open = findMarker(from);
      while (open !== -1) {
        const close = findMarker(open + marker.length);
        if (close === -1) break;
        if (offset >= open + marker.length && offset <= close) return true;
        from = close + marker.length;
        open = findMarker(from);
      }
      return false;
    }

    function computeActiveFormats(value, start, end) {
      const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const lineEnd = value.indexOf('\n', start) === -1 ? value.length : value.indexOf('\n', start);
      const line = value.slice(lineStart, lineEnd);
      const bold = activeInlineMarker(value, start, end, '**');
      // `***x***` 是粗体+斜体组合，此时斜体也应视为激活。
      const italic = activeInlineMarker(value, start, end, '*') || activeInlineMarker(value, start, end, '***');
      return {
        bold,
        italic,
        strike: activeInlineMarker(value, start, end, '~~'),
        heading: /^\s*##(?!#)\s+/.test(line),
        bullet: /^\s*[-*]\s+(?!\[[ xX]\]\s+)/.test(line),
        numbered: /^\s*\d+\.\s+/.test(line),
        checklist: /^\s*[-*]\s+\[[ xX]\]\s+/.test(line),
        quote: /^\s*>\s?/.test(line),
      };
    }

    function formatListDate(value, locale) {
      const date = new Date(value);
      const now = new Date();
      if (date.toDateString() === now.toDateString()) {
        return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
      }
      const options = date.getFullYear() === now.getFullYear()
        ? { month: 'short', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric' };
      return new Intl.DateTimeFormat(locale, options).format(date);
    }

    function formatFullDate(value, locale) {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
      }).format(new Date(value));
    }

    function Icon({ name, size = 18 }) {
      const common = {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: 'false',
      };
      // DSH 图标以 16 单位 viewBox 交付；统一缩放到本插件的 24 单位画框。
      const native16 = (children, attributes = {}) => h('g', {
        key: 'a', transform: 'scale(1.5)', ...attributes,
      }, ...children);
      const paths = {
        notes: [
          h('rect', { key: 'a', x: 4, y: 3.5, width: 16, height: 17, rx: 2.5 }),
          h('path', { key: 'b', d: 'M4 8h16M8 12h8M8 16h6' }),
        ],
        folder: [
          native16([
            h('path', {
              key: 'body',
              d: 'M1.50439 3.11059C1.50439 2.55831 1.95211 2.1106 2.50439 2.1106H5.43389C5.67773 2.1106 5.91318 2.19969 6.09593 2.36113L7.71649 3.79265C7.89924 3.95409 8.1347 4.04319 8.3785 4.04319H13.4958C14.0481 4.04319 14.4958 4.4909 14.4958 5.04319V12.8894C14.4958 13.4417 14.0481 13.8894 13.4958 13.8894H2.50439C1.95211 13.8894 1.50439 13.4417 1.50439 12.8894V4.04319V3.11059Z',
              stroke: 'currentColor',
            }),
            h('path', { key: 'line', d: 'M3.63501 7.66614H12.3647', stroke: 'currentColor' }),
          ], { strokeWidth: 1, strokeLinecap: 'butt', strokeLinejoin: 'miter' }),
        ],
        folderOpen: [
          native16([
            h('path', {
              key: 'flap-fill',
              d: 'M2.55912 7.93683C2.67584 7.49906 3.0723 7.19446 3.52536 7.19446H13.6491C14.3061 7.19446 14.7846 7.81725 14.6153 8.45209L13.4411 12.856C13.3244 13.2938 12.9279 13.5984 12.4748 13.5984H2.35113C1.69411 13.5984 1.21562 12.9756 1.38489 12.3407L2.55912 7.93683Z',
              opacity: 0.16,
            }),
            h('path', {
              key: 'flap',
              d: 'M13.6491 6.69446C14.6346 6.69453 15.3522 7.62895 15.0983 8.58118L13.9245 12.9845C13.7494 13.6412 13.1539 14.0988 12.4743 14.0988H2.35126C1.36574 14.0988 0.648153 13.1643 0.902044 12.212L2.07587 7.80774C2.25102 7.15128 2.84567 6.69455 3.52509 6.69446H13.6491ZM3.52509 7.69446C3.29865 7.69455 3.10004 7.84674 3.04169 8.06555L1.86786 12.4698C1.78345 12.7872 2.02285 13.0988 2.35126 13.0988H12.4743C12.7007 13.0988 12.8992 12.9463 12.9577 12.7277L14.1325 8.32336C14.2171 8.00598 13.9776 7.69453 13.6491 7.69446H3.52509Z',
            }),
            h('path', {
              key: 'back',
              d: 'M4.7666 1.90137C5.13227 1.90144 5.48571 2.03525 5.75977 2.27734L7.27246 3.61328C7.36379 3.69382 7.48174 3.73828 7.60352 3.73828H12.3994C13.2276 3.73841 13.8993 4.41005 13.8994 5.23828V6.7168C13.8183 6.70327 13.735 6.69436 13.6494 6.69434H12.8994V5.23828C12.8993 4.96233 12.6754 4.73841 12.3994 4.73828H7.60352C7.23781 4.73828 6.88446 4.60438 6.61035 4.3623L5.09766 3.02637C5.00636 2.94576 4.88838 2.90144 4.7666 2.90137H2.0498C1.77366 2.90137 1.5498 3.12523 1.5498 3.40137V9.78223L0.902344 12.2119C0.648452 13.1642 1.36604 14.0986 2.35156 14.0986H2.0498C1.2214 14.0986 0.549838 13.427 0.549805 12.5986V3.40137C0.549805 2.57294 1.22138 1.90137 2.0498 1.90137H4.7666Z',
            }),
          ], { fill: 'currentColor', stroke: 'none' }),
        ],
        folderPlus: [
          native16([
            h('path', {
              key: 'folder',
              d: 'M5.54492 2.06738C5.91034 2.06754 6.26318 2.20149 6.53711 2.44336L7.94043 3.68164V4.7998C7.71462 4.74105 7.50367 4.63139 7.32617 4.47461L5.87598 3.19238C5.78477 3.11185 5.66658 3.06754 5.54492 3.06738H2.94922C2.67322 3.06738 2.44946 3.29145 2.44922 3.56738V12.4326C2.44927 12.7087 2.67311 12.9326 2.94922 12.9326H12.9326C13.2086 12.9325 13.4326 12.7086 13.4326 12.4326V8.53613H14.4326V12.4326C14.4326 13.2609 13.7609 13.9325 12.9326 13.9326H2.94922C2.12083 13.9326 1.44927 13.261 1.44922 12.4326V3.56738C1.44946 2.73916 2.12094 2.06738 2.94922 2.06738H5.54492Z',
              fill: 'currentColor', stroke: 'none',
            }),
            h('path', { key: 'plus-h', d: 'M9.75977 4.50208H14.5509', stroke: 'currentColor', strokeWidth: 1 }),
            h('path', { key: 'plus-v', d: 'M12.1492 6.89758L12.1492 2.10642', stroke: 'currentColor', strokeWidth: 1 }),
          ]),
        ],
        compose: [
          h('path', { key: 'a', d: 'M13.5 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-7.5' }),
          h('path', { key: 'b', d: 'm16.8 3.8 3.4 3.4M14 15l1-4 5.5-5.5a1.4 1.4 0 0 0 0-2 1.4 1.4 0 0 0-2 0L13 9l1 6Z' }),
        ],
        search: [h('circle', { key: 'a', cx: 10.5, cy: 10.5, r: 6 }), h('path', { key: 'b', d: 'm15 15 4.5 4.5' })],
        close: [h('path', { key: 'a', d: 'm7 7 10 10M17 7 7 17' })],
        pin: [
          native16([
            h('path', {
              key: 'body',
              d: 'M9.96976 1.70572L13.1554 3.93629L10.9019 8.12317L11.5158 11.605L10.7192 12.7427L2.52767 7.00693L3.3243 5.86922L6.80612 5.25528L9.96976 1.70572Z',
              stroke: 'currentColor', strokeWidth: 1, strokeLinejoin: 'round',
            }),
            h('path', {
              key: 'point',
              d: 'M6.05285 9.47511C6.27284 9.16094 6.70586 9.08458 7.02003 9.30457C7.3342 9.52455 7.41055 9.95757 7.19057 10.2717L3.98587 14.4708L3.21223 13.9291L6.05285 9.47511Z',
              fill: 'currentColor', stroke: 'none',
            }),
          ]),
        ],
        pinFill: [
          native16([
            h('path', {
              key: 'body',
              d: 'M9.96976 1.70572L13.1554 3.93629L10.9019 8.12317L11.5158 11.605L10.7192 12.7427L2.52767 7.00693L3.3243 5.86922L6.80612 5.25528L9.96976 1.70572Z',
              fill: 'currentColor', stroke: 'currentColor', strokeWidth: 1, strokeLinejoin: 'round',
            }),
            h('path', {
              key: 'point',
              d: 'M6.05285 9.47511C6.27284 9.16094 6.70586 9.08458 7.02003 9.30457C7.3342 9.52455 7.41055 9.95757 7.19057 10.2717L3.98587 14.4708L3.21223 13.9291L6.05285 9.47511Z',
              fill: 'currentColor', stroke: 'none',
            }),
          ]),
        ],
        trash: [
          native16([
            h('path', { key: 'lid', d: 'M1.28149 3.88831H14.7187', stroke: 'currentColor' }),
            h('path', { key: 'handle', d: 'M5.41602 3.88833V2.47962C5.41602 2.29282 5.52492 2.11366 5.71876 1.98157C5.9126 1.84948 6.17551 1.77527 6.44964 1.77527H9.55053C9.82466 1.77527 10.0876 1.84948 10.2814 1.98157C10.4753 2.11366 10.5842 2.29282 10.5842 2.47962V3.88833', stroke: 'currentColor' }),
            h('path', { key: 'body', d: 'M2.57349 3.88831L3.19366 13.2943C3.21937 13.5502 3.33952 13.7872 3.53065 13.9593C3.72178 14.1313 3.97016 14.2259 4.22729 14.2246H11.7728C12.0299 14.2259 12.2783 14.1313 12.4694 13.9593C12.6605 13.7872 12.7807 13.5502 12.8064 13.2943L13.4266 3.88831', stroke: 'currentColor' }),
            h('path', { key: 'line-a', d: 'M6.44946 6.98926V11.1238', stroke: 'currentColor' }),
            h('path', { key: 'line-b', d: 'M9.55054 6.98926V11.1238', stroke: 'currentColor' }),
          ], { strokeWidth: 1, strokeLinecap: 'butt', strokeLinejoin: 'miter' }),
        ],
        sidebar: [
          h('rect', { key: 'a', x: 3, y: 4, width: 18, height: 16, rx: 2 }),
          h('path', { key: 'b', d: 'M9 4v16' }),
        ],
        check: [h('path', { key: 'a', d: 'm5 12 4 4L19 6' })],
        alert: [
          h('circle', { key: 'a', cx: 12, cy: 12, r: 8.5 }),
          h('path', { key: 'b', d: 'M12 7.5v5M12 16.2v.2' }),
        ],
        eye: [
          h('path', { key: 'a', d: 'M2.8 12s3.3-6.2 9.2-6.2 9.2 6.2 9.2 6.2-3.3 6.2-9.2 6.2S2.8 12 2.8 12Z' }),
          h('circle', { key: 'b', cx: 12, cy: 12, r: 2.8 }),
        ],
        edit: [
          native16([
            h('path', {
              key: 'frame',
              d: 'M8.85596 2.69971H4.19971C3.37141 2.69971 2.69992 3.37146 2.69971 4.19971V11.8003C2.69992 12.6285 3.37141 13.3003 4.19971 13.3003H11.8003C12.6283 13.2999 13.3001 12.6283 13.3003 11.8003V7.89893H14.3003V11.8003C14.3001 13.1806 13.1806 14.2999 11.8003 14.3003H4.19971C2.81913 14.3003 1.69992 13.1808 1.69971 11.8003V4.19971C1.69992 2.81918 2.81913 1.69971 4.19971 1.69971H8.85596V2.69971Z',
              fill: 'currentColor', stroke: 'none',
            }),
            h('path', { key: 'pencil', d: 'M7.7849 8.23878L13.888 2.13574', stroke: 'currentColor', strokeWidth: 1 }),
          ]),
        ],
        expand: [
          h('path', { key: 'a', d: 'M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5' }),
        ],
        collapse: [
          h('path', { key: 'a', d: 'M4 9h5V4M20 9h-5V4M15 20v-5h5M4 15h5v5' }),
        ],
        sort: [
          h('path', { key: 'a', d: 'M8 6h11M8 12h8M8 18h5' }),
          h('path', { key: 'b', d: 'M4 4v16m0 0 2.5-2.5M4 20l-2.5-2.5' }),
        ],
        undo: [
          h('path', { key: 'a', d: 'M8.5 5 4 9.5 8.5 14' }),
          h('path', { key: 'b', d: 'M4 9.5h9.2a5.8 5.8 0 1 1 0 11.6H9' }),
        ],
        redo: [
          h('path', { key: 'a', d: 'm15.5 5 4.5 4.5-4.5 4.5' }),
          h('path', { key: 'b', d: 'M20 9.5h-9.2a5.8 5.8 0 1 0 0 11.6H15' }),
        ],
        chevronLeft: [h('path', { key: 'a', d: 'm14.5 5-6 7 6 7' })],
        chevronRight: [h('path', { key: 'a', d: 'm9.5 5 6 7-6 7' })],
        checkSquare: [
          h('rect', { key: 'a', x: 4, y: 4, width: 16, height: 16, rx: 3 }),
          h('path', { key: 'b', d: 'm8 12 2.5 2.5L16 9' }),
        ],
        quote: [
          h('path', { key: 'a', d: 'M5.5 11.5h4v5h-5v-4c0-3 2-5 5-5.5M14.5 11.5h4v5h-5v-4c0-3 2-5 5-5.5' }),
        ],
      };
      return h('svg', common, ...(paths[name] || paths.notes));
    }

    function IconButton({ label, icon, onClick, active = false, disabled = false, className = '', buttonRef, title, ...buttonProps }) {
      return h('button', {
        ref: buttonRef,
        type: 'button',
        className: `dsh-notes-icon-button ${active ? 'is-active' : ''} ${className}`,
        'aria-label': label,
        'data-tooltip': title ?? label,
        onClick,
        disabled,
        ...buttonProps,
      }, h(Icon, { name: icon }));
    }

    function PaneResizer({ label, width, minimum, maximum, onResize, onReset }) {
      const cleanup = useRef(null);
      useEffect(() => () => cleanup.current && cleanup.current(), []);
      const startDrag = event => {
        if (event.button !== 0) return;
        event.preventDefault();
        const startX = event.clientX;
        const startWidth = width;
        const move = moveEvent => {
          onResize(Math.min(maximum, Math.max(minimum, startWidth + moveEvent.clientX - startX)));
        };
        const stop = () => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', stop);
          window.removeEventListener('pointercancel', stop);
          cleanup.current = null;
        };
        cleanup.current = stop;
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
      };
      return h('div', {
        className: 'dsh-notes-resizer',
        role: 'separator',
        tabIndex: 0,
        'aria-label': label,
        'aria-orientation': 'vertical',
        'aria-valuemin': minimum,
        'aria-valuemax': maximum,
        'aria-valuenow': Math.round(width),
        onPointerDown: startDrag,
        onDoubleClick: onReset,
        onKeyDown: event => {
          const step = event.shiftKey ? 32 : 12;
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home') return;
          event.preventDefault();
          if (event.key === 'Home') onReset();
          else onResize(Math.min(maximum, Math.max(minimum, width + (event.key === 'ArrowLeft' ? -step : step))));
        },
      });
    }

    function FolderPane({
      t, folders, notes, folderId, onSelect, creating, setCreating, onCreate,
      onDeleteFolder, onRenameFolder, onMoveNote, onReorderFolders, focusRequest, onFocusHandled, compact,
      onRequestClose, onNotice, trashCount, onOpenTrash,
    }) {
      const [name, setName] = useState('');
      const [renamingId, setRenamingId] = useState(null);
      const [renameValue, setRenameValue] = useState('');
      const [renameError, setRenameError] = useState(false);
      const [createError, setCreateError] = useState(false);
      const [dropTarget, setDropTarget] = useState(null);
      const [draggingFolderId, setDraggingFolderId] = useState(null);
      const [folderDrop, setFolderDrop] = useState(null);
      const [confirmDeleteId, setConfirmDeleteId] = useState(null);
      const addFolderRef = useRef(null);
      const paneRef = useRef(null);
      const confirmDeleteRef = useRef(null);
      const rowRefs = useRef(new Map());
      const focusAfterRename = useRef(null);
      const cancelRename = useRef(false);
      const renameCommitted = useRef(false);
      const composingFolderField = useRef(false);
      const wasCreating = useRef(false);
      const restoreFolderFocus = useRef(false);
      useEffect(() => {
        if (renamingId || !focusAfterRename.current) return;
        const row = rowRefs.current.get(focusAfterRename.current);
        focusAfterRename.current = null;
        row && row.focus();
      }, [renamingId]);
      useEffect(() => {
        if (!focusRequest) return;
        const row = rowRefs.current.get(focusRequest.folderId);
        if (row) {
          row.focus();
          onFocusHandled && onFocusHandled();
        }
      }, [focusRequest]);
      useEffect(() => {
        if (!compact) return;
        const target = rowRefs.current.get(folderId) || addFolderRef.current;
        target && target.focus();
      }, [compact]);
      useEffect(() => {
        if (wasCreating.current && !creating && restoreFolderFocus.current) {
          addFolderRef.current && addFolderRef.current.focus();
          restoreFolderFocus.current = false;
        }
        wasCreating.current = creating;
      }, [creating]);
      useEffect(() => {
        if (!confirmDeleteId) return undefined;
        const timer = window.setTimeout(() => setConfirmDeleteId(null), 5000);
        return () => window.clearTimeout(timer);
      }, [confirmDeleteId]);
      useEffect(() => {
        if (!confirmDeleteId) return undefined;
        const cancelOutside = event => {
          if (confirmDeleteRef.current && confirmDeleteRef.current.contains(event.target)) return;
          setConfirmDeleteId(null);
        };
        document.addEventListener('pointerdown', cancelOutside, true);
        return () => document.removeEventListener('pointerdown', cancelOutside, true);
      }, [confirmDeleteId]);
      const submit = () => {
        const value = name.trim();
        if (!value) return false;
        if (onCreate(value) === false) {
          setCreateError(true);
          return false;
        }
        restoreFolderFocus.current = true;
        setCreateError(false);
        setName('');
        return true;
      };
      const beginRename = folderToRename => {
        cancelRename.current = false;
        renameCommitted.current = false;
        setRenamingId(folderToRename.id);
        setRenameValue(folderToRename.name);
        setRenameError(false);
      };
      const finishRename = () => {
        if (renameCommitted.current) return true;
        const value = renameValue.trim();
        const duplicate = folders.some(folder => folder.id !== renamingId && folder.name.toLocaleLowerCase() === value.toLocaleLowerCase());
        if (!value || duplicate) {
          setRenameError(true);
          return false;
        }
        renameCommitted.current = true;
        focusAfterRename.current = renamingId;
        onRenameFolder(renamingId, value);
        setRenamingId(null);
        setRenameError(false);
        return true;
      };
      const folderRow = (id, label, icon) => {
        const count = id === ALL_NOTES ? notes.length : notes.filter(note => note.folderId === id).length;
        const rowIcon = icon === 'folder' && folderId === id ? 'folderOpen' : icon;
        const renaming = renamingId === id;
        return h('div', {
          key: id,
          className: `dsh-notes-folder-row ${id !== ALL_NOTES ? 'has-actions' : ''} ${confirmDeleteId === id ? 'is-confirming' : ''} ${folderId === id ? 'is-selected' : ''} ${dropTarget === id ? 'is-drop-target' : ''} ${draggingFolderId === id ? 'is-dragging' : ''} ${folderDrop && folderDrop.id === id ? (folderDrop.before ? 'is-folder-drop-before' : 'is-folder-drop-after') : ''}`,
          draggable: id !== ALL_NOTES && !renaming,
          onDragStart: id === ALL_NOTES || renaming ? undefined : event => {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('application/x-dsh-folder', id);
            event.dataTransfer.setData('text/plain', id);
            setDraggingFolderId(id);
          },
          onDragEnd: id === ALL_NOTES ? undefined : () => {
            setDraggingFolderId(null);
            setFolderDrop(null);
          },
          onDragOver: id === ALL_NOTES ? undefined : event => {
            const folderDrag = Array.from(event.dataTransfer.types || []).includes('application/x-dsh-folder');
            if (folderDrag) {
              if (id === draggingFolderId) {
                setFolderDrop(null);
                return;
              }
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              const rect = event.currentTarget.getBoundingClientRect();
              const before = event.clientY < rect.top + rect.height / 2;
              setFolderDrop(current => current && current.id === id && current.before === before
                ? current
                : { id, before });
              setDropTarget(null);
              return;
            }
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            setDropTarget(id);
            setFolderDrop(null);
          },
          onDragLeave: id === ALL_NOTES ? undefined : event => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setDropTarget(current => current === id ? null : current);
              setFolderDrop(current => current && current.id === id ? null : current);
            }
          },
          onDrop: id === ALL_NOTES ? undefined : event => {
            event.preventDefault();
            const movedFolderId = event.dataTransfer.getData('application/x-dsh-folder');
            if (movedFolderId) {
              const rect = event.currentTarget.getBoundingClientRect();
              const before = event.clientY < rect.top + rect.height / 2;
              setDropTarget(null);
              setFolderDrop(null);
              setDraggingFolderId(null);
              if (movedFolderId !== id) onReorderFolders(movedFolderId, id, before);
              return;
            }
            setDropTarget(null);
            setFolderDrop(null);
            const noteId = event.dataTransfer.getData('application/x-dsh-note') || event.dataTransfer.getData('text/plain');
            if (noteId) onMoveNote(noteId, id);
          },
        },
        renaming
          ? h('div', { className: 'dsh-notes-folder-rename' },
            h('span', { className: 'dsh-notes-folder-icon' }, h(Icon, { name: rowIcon, size: id === ALL_NOTES ? 18 : 16 })),
            h('form', {
              className: 'dsh-notes-folder-rename-form',
              onSubmit: event => {
                event.preventDefault();
                if (composingFolderField.current) return;
                if (!finishRename()) onNotice && onNotice(t('renameInvalid'), 'error');
              },
            },
            h('input', {
              value: renameValue,
              autoFocus: true,
              'aria-label': t('renameFolder'),
              'aria-invalid': renameError,
              maxLength: 80,
              onFocus: event => event.currentTarget.select(),
              onCompositionStart: () => { composingFolderField.current = true; },
              onCompositionEnd: () => {
                window.setTimeout(() => { composingFolderField.current = false; }, 60);
              },
              onChange: event => { setRenameValue(event.target.value); setRenameError(false); },
              onBlur: () => {
                if (cancelRename.current) {
                  cancelRename.current = false;
                  return;
                }
                if (!finishRename()) {
                  setRenamingId(null);
                  setRenameError(false);
                  onNotice && onNotice(t('renameInvalid'), 'error');
                  if (compact && onRequestClose) onRequestClose();
                }
              },
              onKeyDown: event => {
                if (isComposingEvent(event)) return;
                if (event.key === 'Escape') {
                  event.preventDefault();
                  event.stopPropagation();
                  cancelRename.current = true;
                  setRenamingId(null);
                  setRenameError(false);
                  focusAfterRename.current = id;
                }
              },
            })))
          : [
            h('button', {
              key: 'select',
              ref: element => {
                if (element) rowRefs.current.set(id, element);
                else rowRefs.current.delete(id);
              },
              type: 'button', className: 'dsh-notes-folder-select',
              onClick: () => { setConfirmDeleteId(null); onSelect(id); },
              'aria-current': folderId === id ? 'page' : undefined,
            },
            h('span', { key: 'icon', className: 'dsh-notes-folder-icon' }, h(Icon, { name: rowIcon, size: id === ALL_NOTES ? 18 : 16 })),
            h('span', { key: 'name', className: 'dsh-notes-folder-name' }, label),
            h('span', { key: 'count', className: 'dsh-notes-folder-count' }, String(count))),
            id !== ALL_NOTES && h('button', {
              key: 'rename',
              type: 'button', className: 'dsh-notes-folder-action dsh-notes-folder-edit',
              'aria-label': `${t('renameFolder')}: ${label}`,
              'data-tooltip': t('renameFolder'),
              onClick: event => {
                event.stopPropagation();
                setConfirmDeleteId(null);
                const folder = folders.find(item => item.id === id);
                folder && beginRename(folder);
              },
            }, h(Icon, { name: 'edit', size: 14 })),
            id !== ALL_NOTES && (() => {
              const confirming = confirmDeleteId === id;
              const labelText = confirming
                ? t('confirmDeleteFolder', { name: label, count: String(count) })
                : t('deleteFolder');
              return h('button', {
                key: 'delete',
                ref: element => {
                  if (confirming) confirmDeleteRef.current = element;
                  else if (confirmDeleteRef.current === element) confirmDeleteRef.current = null;
                },
                type: 'button',
                className: `dsh-notes-folder-action ${confirming ? 'dsh-notes-folder-confirm' : 'dsh-notes-folder-delete'}`,
                'aria-label': `${labelText}${confirming ? '' : `: ${label}`}`,
                'data-tooltip': labelText,
                onClick: event => {
                  event.stopPropagation();
                  const folder = folders.find(item => item.id === id);
                  if (!folder) return;
                  if (count > 0 && !confirming) {
                    setConfirmDeleteId(id);
                    return;
                  }
                  setConfirmDeleteId(null);
                  onDeleteFolder(folder);
                },
              }, h(Icon, { name: confirming ? 'check' : 'trash', size: 14 }));
            })(),
          ]);
      };
      const confirmFolder = confirmDeleteId ? folders.find(folder => folder.id === confirmDeleteId) : null;
      const confirmCount = confirmFolder ? notes.filter(note => note.folderId === confirmFolder.id).length : 0;
      const confirmMessage = confirmFolder
        ? t('confirmDeleteFolder', { name: confirmFolder.name, count: String(confirmCount) })
        : '';
      return h('aside', {
        ref: paneRef,
        id: 'dsh-notes-folder-pane',
        className: 'dsh-notes-folders',
        'aria-label': t('folders'),
        role: compact ? 'dialog' : undefined,
        'aria-modal': compact ? true : undefined,
        onKeyDown: event => {
          if (event.key === 'Escape' && confirmDeleteId) {
            event.preventDefault();
            setConfirmDeleteId(null);
            return;
          }
          if (!compact || event.key !== 'Tab' || !paneRef.current) return;
          trapFocus(event, paneRef.current, 'button:not(:disabled), input:not(:disabled), select:not(:disabled)');
        },
      },
        h('div', { className: 'dsh-notes-app-heading' },
          h('span', { className: 'dsh-notes-app-icon' }, h(Icon, { name: 'notes', size: 20 })),
          h('span', { className: 'dsh-notes-app-heading-title' }, t('panel')),
          compact && h(IconButton, {
            label: t('hideFolders'), icon: 'close',
            onClick: onRequestClose, className: 'dsh-notes-folder-close',
          })),
        confirmMessage && h('span', {
          className: 'dsh-notes-sr-only', role: 'status', 'aria-live': 'polite',
        }, confirmMessage),
        h('div', { className: 'dsh-notes-folder-scroll' },
          h('div', { className: 'dsh-notes-section-label' }, t('folders')),
          folderRow(ALL_NOTES, t('allNotes'), 'notes'),
          folders.map(folder => folderRow(folder.id, folder.name, 'folder')),
          creating && h('form', {
            id: 'dsh-notes-new-folder-form',
            className: 'dsh-notes-new-folder',
            onSubmit: event => {
              event.preventDefault();
              if (!composingFolderField.current) submit();
            },
          },
          h(Icon, { name: 'folderPlus', size: 16 }),
          h('input', {
            value: name, onChange: event => { setName(event.target.value); setCreateError(false); },
            placeholder: t('folderName'), 'aria-label': t('folderName'), autoFocus: true, maxLength: 80,
            'aria-invalid': createError,
            onCompositionStart: () => { composingFolderField.current = true; },
            onCompositionEnd: () => {
              window.setTimeout(() => { composingFolderField.current = false; }, 60);
            },
            onKeyDown: event => {
              if (isComposingEvent(event)) return;
              if (event.key === 'Escape') {
                restoreFolderFocus.current = true;
                setCreating(false);
                setCreateError(false);
                setName('');
              }
            },
            onBlur: () => {
              if (!name.trim()) { setCreating(false); setCreateError(false); }
            },
          })),
          h('div', { className: 'dsh-notes-folder-row dsh-notes-trash-folder-row' },
            h('button', {
              type: 'button',
              className: 'dsh-notes-folder-select dsh-notes-trash-link',
              onClick: onOpenTrash,
              'aria-haspopup': 'dialog',
              'aria-label': `${t('recentlyDeleted')}: ${trashCount}`,
            },
            h('span', { className: 'dsh-notes-folder-icon' }, h(Icon, { name: 'trash', size: 16 })),
            h('span', { className: 'dsh-notes-folder-name' }, t('recentlyDeleted')),
            h('span', { className: 'dsh-notes-folder-count' }, String(trashCount))))),
        h('div', { className: 'dsh-notes-folder-footer' },
          h('button', {
            ref: addFolderRef,
            type: 'button', className: 'dsh-notes-add-folder',
            onClick: () => setCreating(true), disabled: creating,
            'aria-expanded': creating, 'aria-controls': 'dsh-notes-new-folder-form',
          }, h(Icon, { name: 'folderPlus', size: 16 }), h('span', null, t('newFolder')))));
    }

    function NoteRow({
      note, selected, locale, folderName, showFolder, t, query, onSelect, onTogglePin,
      tabIndex, buttonRef, onKeyDown,
    }) {
      const title = noteTitle(note, t);
      const pinActionLabel = note.pinned ? t('unpin') : t('pin');
      const pinAriaLabel = `${pinActionLabel}: ${title}`;
      return h('div', {
        className: `dsh-notes-note-row-wrap ${selected ? 'is-selected' : ''}`,
      },
      h('button', {
        ref: buttonRef,
        type: 'button',
        className: `dsh-notes-note-row ${selected ? 'is-selected' : ''}`,
        onClick: onSelect,
        onKeyDown,
        tabIndex,
        draggable: true,
        onDragStart: event => {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('application/x-dsh-note', note.id);
          event.dataTransfer.setData('text/plain', note.id);
        },
        'aria-current': selected ? 'true' : undefined,
      },
      h('span', { className: 'dsh-notes-note-title' },
        h('span', null, highlightMatches(title, query, `title-${note.id}`))),
      h('span', { className: 'dsh-notes-note-preview' },
        h('span', { className: 'dsh-notes-note-date' }, formatListDate(note.updatedAt, locale)),
        h('span', { className: 'dsh-notes-note-snippet' }, highlightMatches(notePreview(note, t), query, `snippet-${note.id}`))),
      showFolder && h('span', { className: 'dsh-notes-note-folder' }, folderName)),
      h('button', {
        type: 'button',
        className: `dsh-notes-note-pin-action ${note.pinned ? 'is-pinned' : ''}`,
        'aria-label': pinAriaLabel,
        'data-tooltip': pinActionLabel,
        'aria-pressed': note.pinned,
        onClick: event => {
          event.stopPropagation();
          onTogglePin(note.id);
        },
      }, h(Icon, { name: note.pinned ? 'pinFill' : 'pin', size: 14 })));
    }

    function NoteList({
      t, notes, folders, folderId, selectedId, query, setQuery, onSelect, onNew, onNewFromSearch,
      onToggleFolders, foldersVisible, locale, searchRef, sort, onSort, folderButtonRef, a11yHidden,
      selectedFocusRequest, selectedNote, onTogglePin, onDelete,
    }) {
      const folder = folders.find(item => item.id === folderId);
      const heading = folderId === ALL_NOTES ? t('allNotes') : folder ? folder.name : t('allNotes');
      const pinned = notes.filter(note => note.pinned);
      const unpinned = notes.filter(note => !note.pinned);
      const [confirmDeleteId, setConfirmDeleteId] = useState(null);
      const rowRefs = useRef(new Map());
      const deleteButtonRef = useRef(null);
      const focusAfterRender = useRef(null);
      const tabStopId = notes.some(note => note.id === selectedId) ? selectedId : notes.length ? notes[0].id : null;
      useEffect(() => {
        setConfirmDeleteId(null);
      }, [selectedId]);
      useEffect(() => {
        if (!confirmDeleteId) return undefined;
        const timer = window.setTimeout(() => setConfirmDeleteId(null), 5000);
        const cancelOutside = event => {
          if (deleteButtonRef.current && deleteButtonRef.current.contains(event.target)) return;
          setConfirmDeleteId(null);
        };
        const cancelEscape = event => {
          if (event.key === 'Escape') setConfirmDeleteId(null);
        };
        document.addEventListener('pointerdown', cancelOutside, true);
        document.addEventListener('keydown', cancelEscape);
        return () => {
          window.clearTimeout(timer);
          document.removeEventListener('pointerdown', cancelOutside, true);
          document.removeEventListener('keydown', cancelEscape);
        };
      }, [confirmDeleteId]);
      useEffect(() => {
        if (!focusAfterRender.current) return;
        const row = rowRefs.current.get(focusAfterRender.current);
        focusAfterRender.current = null;
        row && row.focus();
      }, [selectedId, notes]);
      useEffect(() => {
        if (!selectedFocusRequest) return;
        const row = rowRefs.current.get(selectedFocusRequest.id) || rowRefs.current.get(tabStopId);
        if (row) row.focus();
        else searchRef.current && searchRef.current.focus();
      }, [selectedFocusRequest]);
      const navigate = (event, noteId) => {
        const index = notes.findIndex(note => note.id === noteId);
        let nextIndex;
        if (event.key === 'ArrowDown') nextIndex = Math.min(index + 1, notes.length - 1);
        else if (event.key === 'ArrowUp') nextIndex = Math.max(index - 1, 0);
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = notes.length - 1;
        else return;
        event.preventDefault();
        const next = notes[nextIndex];
        if (!next || next.id === noteId) return;
        focusAfterRender.current = next.id;
        onSelect(next.id);
      };
      const selectedTitle = selectedNote ? noteTitle(selectedNote, t) : '';
      const selectedHasContent = Boolean(selectedNote && (selectedNote.title.trim() || selectedNote.body.trim()));
      const confirmingNoteDelete = Boolean(selectedNote && selectedHasContent && confirmDeleteId === selectedNote.id);
      const deleteLabel = confirmingNoteDelete
        ? t('confirmDeleteNote', { title: selectedTitle })
        : `${t('delete')}${selectedTitle ? `: ${selectedTitle}` : ''}`;
      const group = (items, label) => items.length > 0 && h('section', { key: label, className: 'dsh-notes-note-group' },
        (pinned.length > 0 || label !== t('others')) && h('h2', { className: 'dsh-notes-list-section' }, label),
        items.map(note => h(NoteRow, {
          key: note.id, note, selected: selectedId === note.id, locale, t,
          folderName: (folders.find(item => item.id === note.folderId) || {}).name || '',
          showFolder: folderId === ALL_NOTES || Boolean(query.trim()),
          query,
          onSelect: () => onSelect(note.id),
          onTogglePin,
          tabIndex: tabStopId === note.id ? 0 : -1,
          buttonRef: element => {
            if (element) rowRefs.current.set(note.id, element);
            else rowRefs.current.delete(note.id);
          },
          onKeyDown: event => navigate(event, note.id),
        })));
      return h('section', {
        className: 'dsh-notes-list', 'aria-label': heading,
        'aria-hidden': a11yHidden ? true : undefined,
        inert: a11yHidden ? '' : undefined,
      },
        confirmingNoteDelete && h('span', {
          className: 'dsh-notes-sr-only', role: 'status', 'aria-live': 'polite',
        }, deleteLabel),
        h('div', { className: 'dsh-notes-list-toolbar' },
          h(IconButton, {
            label: foldersVisible ? t('hideFolders') : t('showFolders'), icon: 'sidebar', onClick: onToggleFolders,
            'aria-expanded': foldersVisible, 'aria-controls': 'dsh-notes-folder-pane', buttonRef: folderButtonRef,
          }),
          h('div', { className: 'dsh-notes-list-actions' },
            h(IconButton, {
              label: deleteLabel,
              title: confirmingNoteDelete ? t('confirmDeleteNote', { title: selectedTitle }) : t('delete'),
              icon: confirmingNoteDelete ? 'check' : 'trash',
              disabled: !selectedNote,
              buttonRef: deleteButtonRef,
              className: `dsh-notes-list-delete ${confirmingNoteDelete ? 'is-confirming' : ''}`,
              onClick: () => {
                if (!selectedNote) return;
                if (selectedHasContent && !confirmingNoteDelete) {
                  setConfirmDeleteId(selectedNote.id);
                  return;
                }
                setConfirmDeleteId(null);
                onDelete();
              },
            }),
            h('span', { className: 'dsh-notes-list-actions-divider', 'aria-hidden': true }),
            h(IconButton, {
              label: t('newNote'), title: t('newNoteTitle'), icon: 'compose',
              onClick: onNew, className: 'dsh-notes-compose',
            }))),
        h('div', { className: 'dsh-notes-search-wrap' },
          h(Icon, { name: 'search', size: 15 }),
          h('input', {
            ref: searchRef, type: 'search', value: query, onChange: event => setQuery(event.target.value),
            onKeyDown: event => {
              if (isComposingEvent(event)) return;
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                setQuery('');
              }
            },
            placeholder: t('search'), 'aria-label': t('search'),
          }),
          query && h(IconButton, {
            label: t('clearSearch'), icon: 'close', className: 'dsh-notes-search-clear',
            onClick: () => { setQuery(''); searchRef.current && searchRef.current.focus(); },
          })),
        h('div', { className: 'dsh-notes-list-heading' },
          h('h1', null, heading),
          h('div', { className: 'dsh-notes-list-meta' },
            h('span', null, notes.length === 1 ? t('noteCountOne') : t('noteCount', { count: String(notes.length) })),
            h('label', { className: 'dsh-notes-sort-control' },
              h(Icon, { name: 'sort', size: 14 }),
              h('select', {
                value: sort, onChange: event => onSort(event.target.value), 'aria-label': t('sortBy'), title: t('sortBy'),
              },
              h('option', { value: 'updated' }, t('sortUpdated')),
              h('option', { value: 'created' }, t('sortCreated')),
              h('option', { value: 'title' }, t('sortTitle')))))),
        h('div', { className: 'dsh-notes-list-scroll' },
          notes.length === 0
            ? h('div', { className: 'dsh-notes-list-empty' },
              h(Icon, { name: query ? 'search' : 'notes', size: 30 }),
              h('strong', null, query ? t('noResults') : t('noNotes')),
              h('p', null, query ? t('noResultsBody') : t('noNotesBody')),
              query
                ? h('button', { type: 'button', className: 'dsh-notes-primary-button', onClick: onNewFromSearch },
                  t('newFromSearch', { query: query.trim() }))
                : h('button', { type: 'button', className: 'dsh-notes-primary-button', onClick: onNew }, t('newNote')))
            : [group(pinned, t('pinned')), group(unpinned, t('others'))]));
    }

    function Editor({
      note, t, locale, saveStatus, onChange, titleInputRef,
      focusMode, onToggleFocus, compact, onBack,
    }) {
      const [preview, setPreview] = useState(false);
      const [findOpen, setFindOpen] = useState(false);
      const [findQuery, setFindQuery] = useState('');
      const [findPosition, setFindPosition] = useState(0);
      const [activeFormats, setActiveFormats] = useState({});
      const bodyRef = useRef(null);
      const previewRef = useRef(null);
      const findInputRef = useRef(null);
      const pendingSelection = useRef(null);
      const pendingPreviewFocus = useRef(false);
      const lastBodySelection = useRef({ start: 0, end: 0 });
      const historyRef = useRef({ undo: [], redo: [], lastAt: 0 });
      const findMatches = useMemo(
        () => findMatchOffsets(note ? note.body : '', findQuery),
        [note && note.body, findQuery],
      );
      const readActiveFormats = () => {
        const element = bodyRef.current;
        if (!element) return {};
        return computeActiveFormats(element.value, element.selectionStart, element.selectionEnd);
      };
      const refreshActiveFormats = () => setActiveFormats(readActiveFormats());
      useEffect(() => {
        if (!pendingSelection.current || !bodyRef.current) return;
        const { start, end } = pendingSelection.current;
        pendingSelection.current = null;
        bodyRef.current.focus();
        bodyRef.current.setSelectionRange(start, end);
        refreshActiveFormats();
      }, [note && note.body, preview]);
      useEffect(() => {
        if (!findOpen) return;
        findInputRef.current && findInputRef.current.focus();
        findInputRef.current && findInputRef.current.select();
      }, [findOpen]);
      useEffect(() => {
        if (findMatches.length === 0 ? findPosition !== 0 : findPosition >= findMatches.length) setFindPosition(0);
      }, [findMatches.length, findPosition]);
      useEffect(() => {
        if (!pendingPreviewFocus.current) return;
        pendingPreviewFocus.current = false;
        const target = preview ? previewRef.current : bodyRef.current;
        target && target.focus();
        if (!preview && bodyRef.current) {
          bodyRef.current.setSelectionRange(lastBodySelection.current.start, lastBodySelection.current.end);
        }
      }, [preview]);
      useEffect(() => {
        if (focusMode && preview && previewRef.current) previewRef.current.focus();
      }, [focusMode, preview]);
      if (!note) {
        return h('main', { className: 'dsh-notes-editor dsh-notes-editor-empty' },
          h('div', { className: 'dsh-notes-empty-art' }, h(Icon, { name: 'notes', size: 38 })),
          h('h2', null, t('emptyTitle')),
          h('p', null, t('emptyBody')),
          focusMode && h('button', {
            type: 'button', className: 'dsh-notes-primary-button', onClick: onToggleFocus,
          }, t('exitFocusMode')));
      }
      const statusText = saveStatus === 'saving' ? t('saving') : saveStatus === 'error' ? t('saveError') : t('saved');
      const recordHistory = (previous, immediate = false) => {
        const history = historyRef.current;
        const now = Date.now();
        if (immediate || now - history.lastAt > 700) {
          history.undo.push(previous);
          if (history.undo.length > 100) history.undo.shift();
          history.lastAt = now;
        }
        history.redo = [];
      };
      const applyBody = (value, selection) => {
        onChange({ body: value });
        pendingSelection.current = selection;
      };
      const undoEdit = () => {
        const history = historyRef.current;
        if (history.undo.length === 0) return;
        history.redo.push(note.body);
        const previous = history.undo.pop();
        history.lastAt = 0;
        applyBody(previous, { start: previous.length, end: previous.length });
      };
      const redoEdit = () => {
        const history = historyRef.current;
        if (history.redo.length === 0) return;
        history.undo.push(note.body);
        const next = history.redo.pop();
        history.lastAt = 0;
        applyBody(next, { start: next.length, end: next.length });
      };
      const commitBody = (value, selection) => {
        if (value.length > MAX_BODY_LENGTH || value === note.body) return;
        recordHistory(note.body, true);
        applyBody(value, selection);
      };
      const jumpToFind = (index, value = findQuery) => {
        const matches = findMatchOffsets(note.body, value);
        if (matches.length === 0) {
          setFindPosition(0);
          return;
        }
        const next = ((index % matches.length) + matches.length) % matches.length;
        setFindPosition(next);
        if (preview) setPreview(false);
        window.requestAnimationFrame(() => {
          const element = bodyRef.current;
          if (!element) return;
          const needleLength = value.trim().length;
          element.setSelectionRange(matches[next], matches[next] + needleLength);
          lastBodySelection.current = { start: matches[next], end: matches[next] + needleLength };
        });
      };
      const openFind = () => {
        if (preview) setPreview(false);
        setFindOpen(true);
        window.requestAnimationFrame(() => {
          findInputRef.current && findInputRef.current.focus();
          findInputRef.current && findInputRef.current.select();
        });
      };
      const closeFind = () => {
        setFindOpen(false);
        window.requestAnimationFrame(() => bodyRef.current && bodyRef.current.focus());
      };
      const switchPreview = () => {
        if (!preview && bodyRef.current) {
          lastBodySelection.current = { start: bodyRef.current.selectionStart, end: bodyRef.current.selectionEnd };
        }
        if (!preview) setFindOpen(false);
        pendingPreviewFocus.current = true;
        setPreview(value => !value);
      };
      const applyInline = marker => {
        const element = bodyRef.current;
        if (!element || preview) return;
        const result = formatInlineSelection(element.value, element.selectionStart, element.selectionEnd, marker);
        commitBody(result.value, { start: result.selectionStart, end: result.selectionEnd });
      };
      const applyLine = kind => {
        const element = bodyRef.current;
        if (!element || preview) return;
        const result = formatLineSelection(element.value, element.selectionStart, element.selectionEnd, kind);
        commitBody(result.value, { start: result.selectionStart, end: result.selectionEnd });
      };
      const handleBodyKeyDown = event => {
        const element = bodyRef.current;
        if (!element) return;
        if (isComposingEvent(event)) return;
        const key = event.key.toLowerCase();
        const command = event.metaKey || event.ctrlKey;
        if (command && !event.altKey && key === 'z') {
          event.preventDefault();
          if (event.shiftKey) redoEdit();
          else undoEdit();
          return;
        }
        if (command && !event.altKey && key === 'y') {
          event.preventDefault();
          redoEdit();
          return;
        }
        if (command && !event.altKey && key === 'b') {
          event.preventDefault();
          applyInline('**');
          return;
        }
        if (command && !event.altKey && key === 'i') {
          event.preventDefault();
          applyInline('*');
          return;
        }
        if (command && event.shiftKey && !event.altKey && key === 'x') {
          event.preventDefault();
          applyInline('~~');
          return;
        }
        if (event.key === 'Tab') {
          const { selectionStart, selectionEnd, value } = element;
          const lineStart = value.lastIndexOf('\n', Math.max(0, selectionStart - 1)) + 1;
          const line = value.slice(lineStart).split('\n', 1)[0];
          const listLine = /^\s*(?:[-*]|\d+\.)\s+/.test(line);
          const indent = line.match(/^ {1,2}/);
          // Only list indentation consumes Tab. Elsewhere Tab keeps normal keyboard navigation.
          if ((!event.shiftKey && !listLine) || (event.shiftKey && (!listLine || !indent))) return;
          event.preventDefault();
          if (event.shiftKey) {
            const next = `${value.slice(0, lineStart)}${value.slice(lineStart + indent[0].length)}`;
            commitBody(next, {
              start: Math.max(lineStart, selectionStart - indent[0].length),
              end: Math.max(lineStart, selectionEnd - indent[0].length),
            });
          } else {
            const next = `${value.slice(0, lineStart)}  ${value.slice(lineStart)}`;
            commitBody(next, { start: selectionStart + 2, end: selectionEnd + 2 });
          }
          return;
        }
        if (event.key !== 'Enter' || event.shiftKey) return;
        const lineStart = element.value.lastIndexOf('\n', Math.max(0, element.selectionStart - 1)) + 1;
        let lineEnd = element.value.indexOf('\n', element.selectionStart);
        if (lineEnd === -1) lineEnd = element.value.length;
        const line = element.value.slice(lineStart, lineEnd);
        const unwrap = () => {
          const next = `${element.value.slice(0, lineStart)}${element.value.slice(lineEnd)}`;
          commitBody(next, { start: lineStart, end: lineStart });
        };
        const task = /^(\s*)[-*]\s+\[([ xX])\]\s+(.*)$/.exec(line);
        if (task) {
          event.preventDefault();
          if (!task[3].trim()) { unwrap(); return; }
          const insert = `\n${task[1]}- [ ] `;
          const next = `${element.value.slice(0, element.selectionStart)}${insert}${element.value.slice(element.selectionStart)}`;
          commitBody(next, { start: element.selectionStart + insert.length, end: element.selectionStart + insert.length });
          return;
        }
        const bullet = /^(\s*)[-*]\s+(.*)$/.exec(line);
        if (bullet) {
          event.preventDefault();
          if (!bullet[2].trim()) { unwrap(); return; }
          const insert = `\n${bullet[1]}- `;
          const next = `${element.value.slice(0, element.selectionStart)}${insert}${element.value.slice(element.selectionStart)}`;
          commitBody(next, { start: element.selectionStart + insert.length, end: element.selectionStart + insert.length });
          return;
        }
        const numbered = /^(\s*)(\d+)\.\s+(.*)$/.exec(line);
        if (numbered) {
          event.preventDefault();
          if (!numbered[3].trim()) { unwrap(); return; }
          const insert = `\n${numbered[1]}${Number(numbered[2]) + 1}. `;
          const next = `${element.value.slice(0, element.selectionStart)}${insert}${element.value.slice(element.selectionStart)}`;
          commitBody(next, { start: element.selectionStart + insert.length, end: element.selectionStart + insert.length });
        }
      };
      const handleBodyChange = event => {
        const value = event.target.value;
        if (value.length > MAX_BODY_LENGTH) return;
        recordHistory(note.body);
        onChange({ body: value });
      };
      const toggleTodo = lineIndex => {
        const lines = note.body.split('\n');
        if (lineIndex < 0 || lineIndex >= lines.length) return;
        lines[lineIndex] = lines[lineIndex].replace(/\[([ xX])\]/, (_, mark) => mark.toLowerCase() === 'x' ? '[ ]' : '[x]');
        recordHistory(note.body, true);
        onChange({ body: lines.join('\n') });
      };
      const formatButton = (key, content, label, action, active = false) => h('button', {
        key, type: 'button', className: `dsh-notes-format-button ${active ? 'is-active' : ''}`,
        'aria-label': label, 'data-tooltip': label, 'aria-pressed': active, disabled: preview,
        onMouseDown: event => event.preventDefault(), onClick: action,
      }, content);
      const handleEditorShortcut = event => {
        if (isComposingEvent(event)) return;
        const command = event.metaKey || event.ctrlKey;
        if (command && event.shiftKey && !event.altKey && event.key.toLowerCase() === 'p') {
          event.preventDefault();
          switchPreview();
          return;
        }
        if (command && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'f') {
          event.preventDefault();
          event.stopPropagation();
          openFind();
          return;
        }
        if (event.key === 'Escape' && findOpen) closeFind();
      };
      return h('main', {
        className: `dsh-notes-editor ${focusMode ? 'is-focus-mode' : ''}`,
        onKeyDown: handleEditorShortcut,
      },
        h('div', { className: 'dsh-notes-format-bar', role: 'toolbar', 'aria-label': t('formatting') },
          h('div', { className: 'dsh-notes-format-group' },
            compact && !focusMode && h(IconButton, { label: t('backToList'), icon: 'chevronLeft', onClick: onBack }),
            h('button', {
              type: 'button', className: 'dsh-notes-format-button', 'data-tooltip': t('undoEdit'), 'aria-label': t('undoEdit'),
              onMouseDown: event => event.preventDefault(), onClick: undoEdit,
            }, h(Icon, { name: 'undo', size: 15 })),
            h('button', {
              type: 'button', className: 'dsh-notes-format-button', 'data-tooltip': t('redoEdit'), 'aria-label': t('redoEdit'),
              onMouseDown: event => event.preventDefault(), onClick: redoEdit,
            }, h(Icon, { name: 'redo', size: 15 })),
            h('span', { className: 'dsh-notes-format-divider', 'aria-hidden': true }),
            formatButton('bold', h('strong', null, 'B'), t('bold'), () => applyInline('**'), activeFormats.bold),
            formatButton('italic', h('em', null, 'I'), t('italic'), () => applyInline('*'), activeFormats.italic),
            formatButton('strike', h('span', { className: 'dsh-notes-strike' }, 'S'), t('strikethrough'), () => applyInline('~~'), activeFormats.strike),
            h('span', { className: 'dsh-notes-format-divider', 'aria-hidden': true }),
            formatButton('heading', h('span', { className: 'dsh-notes-format-heading', 'aria-hidden': true },
              'H', h('sup', null, '2')), t('heading'), () => applyLine('heading'), activeFormats.heading),
            formatButton('bullet', '•', t('bulletedList'), () => applyLine('bullet'), activeFormats.bullet),
            formatButton('numbered', '1.', t('numberedList'), () => applyLine('numbered'), activeFormats.numbered),
            formatButton('checklist', h(Icon, { name: 'checkSquare', size: 15 }), t('checklist'), () => applyLine('checklist'), activeFormats.checklist),
            formatButton('quote', h(Icon, { name: 'quote', size: 15 }), t('quote'), () => applyLine('quote'), activeFormats.quote)),
          h('div', { className: 'dsh-notes-format-group' },
            h(IconButton, {
              label: focusMode ? t('exitFocusMode') : t('focusMode'),
              icon: focusMode ? 'collapse' : 'expand', active: focusMode, onClick: onToggleFocus,
              'aria-pressed': focusMode,
            }),
            h('button', {
              type: 'button', className: `dsh-notes-preview-toggle ${preview ? 'is-active' : ''}`,
              onClick: switchPreview, 'aria-pressed': preview,
              'data-tooltip': preview ? t('edit') : t('preview'),
              'aria-label': preview ? t('edit') : t('preview'),
            }, h(Icon, { name: preview ? 'edit' : 'eye', size: 15 }), h('span', null, preview ? t('edit') : t('preview'))))),
        findOpen && h('div', { className: 'dsh-notes-find-bar', role: 'search' },
          h(Icon, { name: 'search', size: 14 }),
          h('input', {
            ref: findInputRef, type: 'search', value: findQuery,
            placeholder: t('noteSearchPlaceholder'), 'aria-label': t('noteSearch'),
            onChange: event => {
              const value = event.target.value;
              setFindQuery(value);
              jumpToFind(0, value);
            },
            onKeyDown: event => {
              if (isComposingEvent(event)) return;
              if (event.key === 'Enter') {
                event.preventDefault();
                event.stopPropagation();
                jumpToFind(findPosition + (event.shiftKey ? -1 : 1));
              } else if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                closeFind();
              }
            },
          }),
          h('span', { className: 'dsh-notes-find-count', role: 'status' },
            findQuery.trim()
              ? findMatches.length > 0
                ? t('matchCount', { current: String(findPosition + 1), total: String(findMatches.length) })
                : t('noResults')
              : ''),
          h(IconButton, {
            label: t('previousMatch'), icon: 'chevronLeft', onClick: () => jumpToFind(findPosition - 1),
            disabled: findMatches.length === 0, onMouseDown: event => event.preventDefault(),
          }),
          h(IconButton, {
            label: t('nextMatch'), icon: 'chevronRight', onClick: () => jumpToFind(findPosition + 1),
            disabled: findMatches.length === 0, onMouseDown: event => event.preventDefault(),
          }),
          h(IconButton, { label: t('closeNoteSearch'), icon: 'close', onClick: closeFind })),
        preview
          ? h('div', {
            ref: previewRef, className: 'dsh-notes-preview', tabIndex: 0,
            role: 'document', 'aria-label': t('preview'),
          },
            note.title.trim() && h('h1', { className: 'dsh-notes-preview-title' }, note.title),
            h(MarkdownPreview, { text: note.body, t, onToggleTodo: toggleTodo }))
          : h('div', { className: 'dsh-notes-writing' },
            h('input', {
              ref: titleInputRef,
              className: 'dsh-notes-title-input',
              value: note.title,
              onChange: event => onChange({ title: event.target.value }),
              onKeyDown: event => {
                if (isComposingEvent(event)) return;
                if (event.key === 'Enter') {
                  event.preventDefault();
                  bodyRef.current && bodyRef.current.focus();
                  bodyRef.current && bodyRef.current.setSelectionRange(0, 0);
                }
              },
              placeholder: t('titlePlaceholder'),
              'aria-label': t('titlePlaceholder'),
              maxLength: 500,
            }),
            h('textarea', {
              ref: bodyRef,
              className: 'dsh-notes-body-input',
              value: note.body,
              onChange: handleBodyChange,
              onKeyDown: handleBodyKeyDown,
              onSelect: refreshActiveFormats,
              onKeyUp: refreshActiveFormats,
              onMouseUp: refreshActiveFormats,
              onFocus: refreshActiveFormats,
              onBlur: () => setActiveFormats({}),
              placeholder: t('bodyPlaceholder'),
              'aria-label': t('bodyPlaceholder'),
              maxLength: MAX_BODY_LENGTH,
              spellCheck: true,
            })),
        h('footer', { className: 'dsh-notes-editor-footer' },
          h('span', {
            className: `dsh-notes-footer-status ${saveStatus === 'error' ? 'is-error' : ''}`,
            role: 'status',
            title: saveStatus === 'error' ? statusText : undefined,
          }, statusText),
          h('time', { className: 'dsh-notes-editor-date', dateTime: note.updatedAt }, formatFullDate(note.updatedAt, locale)),
          h('span', { className: 'dsh-notes-character-count' },
            note.body.length === 1 ? t('characterOne') : t('characters', { count: String(note.body.length) }))));
    }

    function TrashDialog({ t, locale, entries, onRestore, onPurge, onEmpty, onClose }) {
      const [confirmId, setConfirmId] = useState(null);
      const [confirmEmpty, setConfirmEmpty] = useState(false);
      const dialogRef = useRef(null);
      const closeRef = useRef(null);
      const previousFocus = useRef(null);
      const sorted = useMemo(
        () => [...entries].sort((a, b) => b.deletedAt.localeCompare(a.deletedAt)),
        [entries],
      );
      useEffect(() => {
        previousFocus.current = document.activeElement;
        window.requestAnimationFrame(() => closeRef.current && closeRef.current.focus());
        return () => {
          const previous = previousFocus.current;
          if (previous && previous.isConnected) previous.focus();
        };
      }, []);
      useEffect(() => {
        if (!confirmId) return undefined;
        const timer = window.setTimeout(() => setConfirmId(null), 5000);
        return () => window.clearTimeout(timer);
      }, [confirmId]);
      useEffect(() => {
        if (!confirmEmpty) return undefined;
        const timer = window.setTimeout(() => setConfirmEmpty(false), 5000);
        return () => window.clearTimeout(timer);
      }, [confirmEmpty]);
      useEffect(() => {
        if (confirmId && !entries.some(entry => entry.id === confirmId)) setConfirmId(null);
        if (confirmEmpty && entries.length === 0) setConfirmEmpty(false);
        if (dialogRef.current && !dialogRef.current.contains(document.activeElement)) {
          closeRef.current && closeRef.current.focus();
        }
      }, [entries, confirmId, confirmEmpty]);
      useEffect(() => {
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
            return;
          }
          if (event.key !== 'Tab' || !dialogRef.current) return;
          trapFocus(event, dialogRef.current,
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])');
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
      }, [onClose]);
      const entryTitle = entry => entry.kind === 'note' ? noteTitle(entry.note, t) : entry.folder.name;
      return h('div', {
        className: 'dsh-notes-trash-backdrop',
        onClick: event => {
          if (event.target === event.currentTarget) onClose();
        },
      },
      h('section', {
        ref: dialogRef,
        className: 'dsh-notes-trash-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'dsh-notes-trash-title',
        'aria-describedby': 'dsh-notes-trash-description',
        onClick: event => event.stopPropagation(),
      },
      h('header', { className: 'dsh-notes-trash-header' },
        h('div', null,
          h('h2', { id: 'dsh-notes-trash-title' }, t('recentlyDeleted')),
          h('p', { id: 'dsh-notes-trash-description' }, t('trashDescription'))),
        h(IconButton, {
          label: t('closeTrash'), icon: 'close',
          buttonRef: closeRef, className: 'dsh-notes-trash-close',
          'data-tooltip': undefined,
          onClick: onClose,
        })),
      sorted.length === 0
        ? h('div', { className: 'dsh-notes-trash-empty' },
          h('span', { className: 'dsh-notes-empty-art' }, h(Icon, { name: 'trash', size: 30 })),
          h('strong', null, t('trashEmpty')),
          h('p', null, t('trashEmptyBody')))
        : h('div', { className: 'dsh-notes-trash-list' },
          sorted.map(entry => {
            const noteCount = entry.kind === 'folder'
              ? (entry.notes.length === 1 ? t('noteCountOne') : t('noteCount', { count: String(entry.notes.length) }))
              : '';
            const meta = entry.kind === 'note'
              ? t('trashNoteMeta', { folder: entry.folderName || t('defaultFolder'), date: formatFullDate(entry.deletedAt, locale) })
              : t('trashFolderMeta', { count: noteCount, date: formatFullDate(entry.deletedAt, locale) });
            const confirming = confirmId === entry.id;
            return h('div', { key: entry.id, className: 'dsh-notes-trash-row' },
              h('span', { className: 'dsh-notes-trash-icon' },
                h(Icon, { name: entry.kind === 'folder' ? 'folder' : 'notes', size: 18 })),
              h('span', { className: 'dsh-notes-trash-content' },
                h('strong', null, entryTitle(entry)),
                h('span', { className: 'dsh-notes-trash-meta' }, meta)),
              h('span', { className: 'dsh-notes-trash-actions' },
                h('button', {
                  type: 'button', className: 'dsh-notes-trash-restore',
                  'aria-label': `${t('restore')}: ${entryTitle(entry)}`,
                  onClick: () => {
                    setConfirmId(null);
                    setConfirmEmpty(false);
                    onRestore(entry.id);
                  },
                }, t('restore')),
                h('button', {
                  type: 'button',
                  className: `dsh-notes-trash-purge ${confirming ? 'is-confirming' : ''}`,
                  'aria-label': `${confirming ? t('confirmPermanentDelete') : t('deletePermanently')}: ${entryTitle(entry)}`,
                  onClick: () => {
                    if (!confirming) {
                      setConfirmId(entry.id);
                      setConfirmEmpty(false);
                      return;
                    }
                    setConfirmEmpty(false);
                    setConfirmId(null);
                    onPurge(entry.id);
                  },
                }, confirming ? t('confirmPermanentDelete') : t('deletePermanently'))));
          })),
      sorted.length > 0 && h('footer', { className: 'dsh-notes-trash-footer' },
        h('button', {
          type: 'button',
          className: `dsh-notes-trash-empty-button ${confirmEmpty ? 'is-confirming' : ''}`,
          onClick: () => {
            if (!confirmEmpty) {
              setConfirmEmpty(true);
              setConfirmId(null);
              return;
            }
            setConfirmEmpty(false);
            onEmpty();
          },
        }, confirmEmpty ? t('confirmEmptyTrash') : t('emptyTrash')))));
    }

    function NotesApp({ ctx, t }) {
      const localeSnapshot = useSyncExternalStore(
        listener => ctx.locale.subscribe(listener),
        () => ctx.locale.getSnapshot(),
      );
      const locale = t('time.locale');
      const [state, setState] = useState(() => loadWorkspace(t));
      const [preferences, setPreferences] = useState(loadPreferences);
      const foldersVisible = preferences.foldersVisible;
      const setFoldersVisible = value => setPreferences(current => ({
        ...current,
        foldersVisible: typeof value === 'function' ? value(current.foldersVisible) : value,
      }));
      const [query, setQuery] = useState('');
      const [notice, setNotice] = useState(null);
      const [tooltip, setTooltip] = useState(null);
      const [trashOpen, setTrashOpen] = useState(false);
      const [saveStatus, setSaveStatus] = useState(state.loadError ? 'error' : 'saved');
      const [focusMode, setFocusMode] = useState(false);
      const [compact, setCompact] = useState(false);
      const [compactView, setCompactView] = useState('list');
      const [listFocusRequest, setListFocusRequest] = useState(null);
      const [compactFolderOpen, setCompactFolderOpen] = useState(false);
      const [folderFocusRequest, setFolderFocusRequest] = useState(null);
      const [creatingFolder, setCreatingFolder] = useState(false);
      const [deleted, setDeleted] = useState(null);
      const [undoHovered, setUndoHovered] = useState(false);
      const [undoFocused, setUndoFocused] = useState(false);
      const undoPaused = undoHovered || undoFocused;
      const rootRef = useRef(null);
      const folderToggleRef = useRef(null);
      const wasCompact = useRef(false);
      const previousFolderOverlay = useRef(false);
      const searchRef = useRef(null);
      const titleInputRef = useRef(null);
      const undoButtonRef = useRef(null);
      const searchOrigin = useRef(null);
      const focusTitle = useRef(false);
      const tooltipTimer = useRef(null);
      const tooltipTarget = useRef(null);
      const flushSaveRef = useRef(null);
      flushSaveRef.current = updateStatus => {
        if (state.loadError) {
          if (updateStatus) setSaveStatus('error');
          return;
        }
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
            version: 2, folders: state.folders, notes: state.notes, trash: state.trash,
          }));
          if (updateStatus) setSaveStatus('saved');
        } catch (_error) {
          if (updateStatus) setSaveStatus('error');
        }
      };

      useEffect(() => {
        if (state.loadError) {
          setSaveStatus('error');
          return undefined;
        }
        setSaveStatus('saving');
        const timer = window.setTimeout(() => flushSaveRef.current(true), 350);
        return () => window.clearTimeout(timer);
      }, [state.folders, state.notes, state.trash, state.loadError]);

      useEffect(() => {
        const flush = () => flushSaveRef.current(false);
        window.addEventListener('pagehide', flush);
        return () => {
          window.removeEventListener('pagehide', flush);
          flush();
        };
      }, []);

      useEffect(() => {
        if (state.loadError) return;
        try {
          window.localStorage.setItem(UI_KEY, JSON.stringify({ folderId: state.folderId, selectedId: state.selectedId }));
        } catch (_error) {
          // The data save indicator reports unavailable storage; selection is nonessential.
        }
      }, [state.folderId, state.selectedId, state.loadError]);

      useEffect(() => {
        const timer = window.setTimeout(() => {
          try {
            window.localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
          } catch (_error) {
            // Preferences are optional; the workspace save indicator covers storage health.
          }
        }, 120);
        return () => window.clearTimeout(timer);
      }, [preferences]);

      useEffect(() => {
        const element = rootRef.current;
        if (!element) return undefined;
        const measure = width => {
          const next = width < 700;
          setCompact(next);
          if (next !== wasCompact.current) {
            wasCompact.current = next;
            setCompactFolderOpen(false);
            if (next) setCompactView('list');
          }
        };
        measure(element.getBoundingClientRect().width);
        if (typeof ResizeObserver !== 'function') {
          const onResize = () => measure(element.getBoundingClientRect().width);
          window.addEventListener('resize', onResize);
          return () => window.removeEventListener('resize', onResize);
        }
        const observer = new ResizeObserver(entries => {
          const entry = entries[0];
          if (entry) measure(entry.contentRect.width);
        });
        observer.observe(element);
        return () => observer.disconnect();
      }, [state.loadError]);

      useEffect(() => {
        if (!notice) return undefined;
        const timer = window.setTimeout(() => setNotice(null), 2600);
        return () => window.clearTimeout(timer);
      }, [notice]);

      useEffect(() => {
        if (deleted && undoButtonRef.current) undoButtonRef.current.focus();
      }, [deleted]);

      useEffect(() => {
        if (!deleted || undoPaused) return undefined;
        const timer = window.setTimeout(() => setDeleted(null), 5000);
        return () => window.clearTimeout(timer);
      }, [deleted, undoPaused]);

      const visibleNotes = useMemo(() => {
        const needle = query.trim().toLocaleLowerCase(locale);
        const matching = state.notes.filter(note => {
          if (state.folderId !== ALL_NOTES && note.folderId !== state.folderId) return false;
          if (!needle) return true;
          const folder = state.folders.find(item => item.id === note.folderId);
          return `${note.title}\n${note.body}\n${folder ? folder.name : ''}`.toLocaleLowerCase(locale).includes(needle);
        });
        return sortNotes(matching, preferences.sort, locale);
      }, [state.notes, state.folders, state.folderId, query, locale, preferences.sort]);

      useEffect(() => {
        const selected = state.notes.find(note => note.id === state.selectedId);
        if (selected && (state.folderId === ALL_NOTES || selected.folderId === state.folderId)) return;
        const candidates = sortNotes(
          state.notes.filter(note => state.folderId === ALL_NOTES || note.folderId === state.folderId),
          preferences.sort,
          locale,
        );
        const nextId = candidates.length > 0 ? candidates[0].id : null;
        setState(current => current.selectedId === nextId ? current : { ...current, selectedId: nextId });
      }, [state.notes, state.folderId, state.selectedId, preferences.sort, locale]);

      const selectedNote = state.notes.find(note => note.id === state.selectedId) || null;

      useEffect(() => {
        if (!focusTitle.current || !selectedNote) return;
        focusTitle.current = false;
        titleInputRef.current && titleInputRef.current.focus();
      }, [state.selectedId, selectedNote]);

      useEffect(() => {
        if (focusMode && titleInputRef.current) titleInputRef.current.focus();
      }, [focusMode]);

      useEffect(() => {
        if (focusMode && !selectedNote) setFocusMode(false);
      }, [focusMode, selectedNote]);

      useEffect(() => {
        if (previousFolderOverlay.current && !compactFolderOpen && !deleted) {
          window.requestAnimationFrame(() => folderToggleRef.current && folderToggleRef.current.focus());
        }
        previousFolderOverlay.current = compactFolderOpen;
      }, [compactFolderOpen]);

      useEffect(() => {
        if (compact && !focusMode && !selectedNote && compactView === 'editor') {
          setCompactView('list');
          setListFocusRequest({ id: state.selectedId, nonce: Date.now() });
        }
      }, [compact, focusMode, selectedNote, compactView, state.selectedId]);

      useEffect(() => {
        if (compact && compactView === 'editor' && selectedNote) titleInputRef.current && titleInputRef.current.focus();
      }, [compact, compactView, state.selectedId]);

      const showNotice = (message, type = 'success') => setNotice({ message, type });

      const hideTooltip = () => {
        window.clearTimeout(tooltipTimer.current);
        tooltipTimer.current = null;
        tooltipTarget.current = null;
        setTooltip(null);
      };

      const tooltipButtonFrom = event => {
        const target = event.target;
        if (!target || typeof target.closest !== 'function') return null;
        const button = target.closest('[data-tooltip]');
        return button instanceof HTMLElement && !button.disabled ? button : null;
      };

      const hideTooltipOnLeave = event => {
        const button = tooltipButtonFrom(event);
        if (!button || tooltipTarget.current !== button) return;
        if (event.relatedTarget && button.contains(event.relatedTarget)) return;
        hideTooltip();
      };

      const scheduleTooltip = button => {
        if (!button || tooltipTarget.current === button) return;
        window.clearTimeout(tooltipTimer.current);
        tooltipTarget.current = button;
        setTooltip(null);
        tooltipTimer.current = window.setTimeout(() => {
          if (!button.isConnected || tooltipTarget.current !== button) return;
          const rect = button.getBoundingClientRect();
          const alignLeft = rect.left < 180;
          const above = rect.bottom + 40 > window.innerHeight;
          setTooltip({
            text: button.getAttribute('data-tooltip'),
            left: alignLeft ? rect.left : rect.right,
            top: above ? rect.top - 8 : rect.bottom + 8,
            transform: `translate(${alignLeft ? '0' : '-100%'}, ${above ? '-100%' : '0'})`,
          });
        }, 1000);
      };

      useEffect(() => () => window.clearTimeout(tooltipTimer.current), []);

      const changeQuery = value => {
        if (!query.trim() && value.trim()) {
          searchOrigin.current = state.selectedId;
        }
        if (query.trim() && !value.trim() && searchOrigin.current) {
          const origin = searchOrigin.current;
          searchOrigin.current = null;
          if (state.notes.some(note => note.id === origin)) {
            setState(current => ({ ...current, selectedId: origin }));
          }
        }
        setQuery(value);
      };

      const selectFolder = folderId => {
        searchOrigin.current = null;
        setQuery('');
        setCompactFolderOpen(false);
        if (compact) setCompactView('list');
        setState(current => {
          const candidates = sortNotes(
            current.notes.filter(note => folderId === ALL_NOTES || note.folderId === folderId),
            preferences.sort,
            locale,
          );
          return { ...current, folderId, selectedId: candidates.length ? candidates[0].id : null };
        });
      };

      const toggleFoldersPane = () => {
        if (compact) setCompactFolderOpen(value => !value);
        else setFoldersVisible(value => !value);
      };

      const exitFocusMode = () => {
        setFocusMode(false);
        if (compact) setListFocusRequest({ id: state.selectedId, nonce: Date.now() });
      };

      const toggleFocusMode = () => {
        if (focusMode) {
          exitFocusMode();
          return;
        }
        if (compact) setCompactView('editor');
        setFocusMode(true);
      };

      const backToList = () => {
        setCompactView('list');
        setListFocusRequest({ id: state.selectedId, nonce: Date.now() });
      };

      const createNote = (initialTitle = '') => {
        const now = new Date().toISOString();
        const noteId = makeId('note');
        const safeTitle = String(initialTitle).slice(0, 500);
        focusTitle.current = true;
        searchOrigin.current = null;
        setQuery('');
        if (compact) {
          setCompactView('editor');
          setCompactFolderOpen(false);
        }
        setState(current => {
          let folders = current.folders;
          if (folders.length === 0) {
            folders = [{ id: makeId('folder'), name: t('defaultFolder'), createdAt: now }];
          }
          const folderId = current.folderId === ALL_NOTES || !folders.some(folder => folder.id === current.folderId)
            ? folders[0].id
            : current.folderId;
          const note = {
            id: noteId, folderId, title: safeTitle, body: '', pinned: false, createdAt: now, updatedAt: now,
          };
          return { ...current, folders, notes: [note, ...current.notes], selectedId: note.id };
        });
      };

      const createSearchNote = () => createNote(query.trim());

      const createFolder = name => {
        const value = String(name || '').trim().slice(0, 80);
        if (!value) return false;
        const duplicate = state.folders.some(folder => folder.name.trim().toLocaleLowerCase() === value.toLocaleLowerCase());
        if (duplicate) {
          showNotice(t('createInvalid'), 'error');
          return false;
        }
        const folder = { id: makeId('folder'), name: value, createdAt: new Date().toISOString() };
        setCreatingFolder(false);
        searchOrigin.current = null;
        setQuery('');
        setCompactFolderOpen(false);
        if (compact) setCompactView('list');
        setState(current => ({ ...current, folders: [...current.folders, folder], folderId: folder.id, selectedId: null }));
        return true;
      };

      const renameFolder = (folderId, name) => {
        setState(current => ({
          ...current,
          folders: current.folders.map(folder => folder.id === folderId ? { ...folder, name } : folder),
        }));
        showNotice(t('folderRenamed'));
      };

      const reorderFolders = (sourceId, targetId, before) => {
        if (sourceId === targetId) return;
        setState(current => {
          const sourceIndex = current.folders.findIndex(folder => folder.id === sourceId);
          const targetIndex = current.folders.findIndex(folder => folder.id === targetId);
          if (sourceIndex === -1 || targetIndex === -1) return current;
          const folders = [...current.folders];
          const [moved] = folders.splice(sourceIndex, 1);
          const insertionIndex = folders.findIndex(folder => folder.id === targetId) + (before ? 0 : 1);
          folders.splice(insertionIndex, 0, moved);
          return { ...current, folders };
        });
      };

      const moveNote = (noteId, folderId) => {
        const destination = state.folders.find(folder => folder.id === folderId);
        if (!destination) return;
        setState(current => ({
          ...current,
          notes: current.notes.map(note => note.id === noteId
            ? { ...note, folderId, updatedAt: new Date().toISOString() }
            : note),
        }));
        showNotice(t('movedToFolder', { name: destination.name }));
      };

      const updateNote = patch => {
        if (!selectedNote) return;
        const updatedAt = new Date().toISOString();
        setState(current => ({
          ...current,
          notes: current.notes.map(note => note.id === selectedNote.id ? { ...note, ...patch, updatedAt } : note),
        }));
      };

      const togglePin = noteId => {
        setState(current => ({
          ...current,
          notes: current.notes.map(note => note.id === noteId ? { ...note, pinned: !note.pinned } : note),
        }));
      };

      const deleteNote = () => {
        if (!selectedNote) return;
        const folder = state.folders.find(item => item.id === selectedNote.folderId);
        const entry = {
          id: makeId('trash'),
          kind: 'note',
          deletedAt: new Date().toISOString(),
          note: { ...selectedNote },
          folderName: folder ? folder.name : '',
        };
        setUndoHovered(false);
        setUndoFocused(false);
        setDeleted({ kind: 'note', trashId: entry.id });
        setState(current => ({
          ...current,
          notes: current.notes.filter(note => note.id !== selectedNote.id),
          trash: trimTrash([entry, ...(current.trash || [])]),
          selectedId: null,
        }));
      };

      const deleteFolder = folderToDelete => {
        if (folderToDelete.id === ALL_NOTES) return;
        if (!state.folders.some(folder => folder.id === folderToDelete.id)) return;
        const folderNotes = state.notes.filter(note => note.folderId === folderToDelete.id);
        const entry = {
          id: makeId('trash'),
          kind: 'folder',
          deletedAt: new Date().toISOString(),
          folder: { ...folderToDelete },
          notes: folderNotes.map(note => ({ ...note })),
        };
        setUndoHovered(false);
        setUndoFocused(false);
        setDeleted({ kind: 'folder', trashId: entry.id, folder: folderToDelete, notes: folderNotes });
        if (compact) {
          setCompactFolderOpen(false);
          setCompactView('list');
        }
        setState(current => {
          const notes = current.notes.filter(note => note.folderId !== folderToDelete.id);
          return {
            ...current,
            folders: current.folders.filter(folder => folder.id !== folderToDelete.id),
            notes,
            trash: trimTrash([entry, ...(current.trash || [])]),
            folderId: current.folderId === folderToDelete.id ? ALL_NOTES : current.folderId,
            selectedId: notes.some(note => note.id === current.selectedId) ? current.selectedId : null,
          };
        });
      };

      const restoreTrashEntry = (entryId, { fromUndo = false } = {}) => {
        const entry = (state.trash || []).find(item => item.id === entryId);
        if (!entry) return false;
        setDeleted(current => current && current.trashId === entryId ? null : current);
        setUndoHovered(false);
        setUndoFocused(false);
        if (entry.kind === 'note') {
          const targetFolder = state.folders.find(folder => folder.id === entry.note.folderId) || state.folders[0];
          if (!targetFolder) return false;
          const noteId = state.notes.some(note => note.id === entry.note.id) ? makeId('note') : entry.note.id;
          const restoredNote = { ...entry.note, id: noteId, folderId: targetFolder.id };
          setState(current => ({
            ...current,
            notes: [...current.notes, restoredNote],
            trash: (current.trash || []).filter(item => item.id !== entryId),
            folderId: targetFolder.id,
            selectedId: restoredNote.id,
          }));
          if (fromUndo) {
            focusTitle.current = true;
            if (compact) setCompactView('editor');
          }
          showNotice(t('restoredNote'));
          return true;
        }
        const folderId = state.folders.some(folder => folder.id === entry.folder.id)
          ? makeId('folder')
          : entry.folder.id;
        const takenNames = new Set(state.folders.map(folder => folder.name.trim().toLocaleLowerCase()));
        let folderName = entry.folder.name;
        if (takenNames.has(folderName.toLocaleLowerCase())) {
          const base = folderName;
          let suffix = 2;
          do {
            const suffixText = ` ${suffix}`;
            folderName = `${base.slice(0, 80 - suffixText.length)}${suffixText}`;
            suffix += 1;
          } while (takenNames.has(folderName.toLocaleLowerCase()));
        }
        const seenNoteIds = new Set(state.notes.map(note => note.id));
        const restoredNotes = entry.notes.map(note => {
          const id = seenNoteIds.has(note.id) ? makeId('note') : note.id;
          seenNoteIds.add(id);
          return { ...note, id, folderId };
        });
        const restoredFolder = { ...entry.folder, id: folderId, name: folderName };
        setState(current => ({
          ...current,
          folders: [...current.folders, restoredFolder],
          notes: [...current.notes, ...restoredNotes],
          trash: (current.trash || []).filter(item => item.id !== entryId),
          folderId,
          selectedId: restoredNotes.length > 0 ? restoredNotes[0].id : current.selectedId,
        }));
        setFoldersVisible(true);
        setFocusMode(false);
        if (fromUndo) {
          setFolderFocusRequest(restoredNotes.length > 0 ? null : { folderId, nonce: Date.now() });
          focusTitle.current = restoredNotes.length > 0;
          if (compact) setCompactView(restoredNotes.length > 0 ? 'editor' : 'list');
        }
        showNotice(t('restoredFolder'));
        return true;
      };

      const undoDelete = () => {
        if (!deleted) return;
        const trashId = deleted.trashId;
        setUndoHovered(false);
        setUndoFocused(false);
        setDeleted(null);
        restoreTrashEntry(trashId, { fromUndo: true });
      };

      const permanentlyDelete = entryId => {
        if (!(state.trash || []).some(entry => entry.id === entryId)) return;
        setState(current => ({ ...current, trash: (current.trash || []).filter(entry => entry.id !== entryId) }));
        setDeleted(current => current && current.trashId === entryId ? null : current);
        setUndoHovered(false);
        setUndoFocused(false);
        showNotice(t('permanentlyDeleted'));
      };

      const emptyTrash = () => {
        if (!(state.trash || []).length) return;
        setState(current => ({ ...current, trash: [] }));
        setDeleted(null);
        setUndoHovered(false);
        setUndoFocused(false);
        showNotice(t('trashEmptied'));
      };

      const closeTrash = () => {
        setTrashOpen(false);
        if (compact) {
          window.requestAnimationFrame(() => folderToggleRef.current && folderToggleRef.current.focus());
        }
      };

      const onRootKeyDown = event => {
        if (isComposingEvent(event)) return;
        if (trashOpen) {
          if (event.key === 'Escape') closeTrash();
          return;
        }
        const command = event.metaKey || event.ctrlKey;
        if (command && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'f') {
          event.preventDefault();
          if (focusMode) setFocusMode(false);
          if (compact) {
            setCompactFolderOpen(false);
            setCompactView('list');
          }
          window.requestAnimationFrame(() => searchRef.current && searchRef.current.focus());
          return;
        }
        if (command && event.shiftKey && !event.altKey && event.key.toLowerCase() === 'f') {
          if (!focusMode && !selectedNote) return;
          event.preventDefault();
          toggleFocusMode();
          return;
        }
        if (command && event.altKey && event.key.toLowerCase() === 'n') {
          event.preventDefault();
          createNote();
          return;
        }
        if (event.key === 'Escape' && compactFolderOpen) {
          setCompactFolderOpen(false);
          return;
        }
        if (event.key === 'Escape' && focusMode) exitFocusMode();
      };

      if (state.loadError) {
        return h(React.Fragment, null,
          h('style', null, css),
          h('div', { className: 'dsh-notes-root dsh-notes-storage-error-root' },
            h('section', { className: 'dsh-notes-storage-error', role: 'alert' },
              h('div', { className: 'dsh-notes-empty-art' }, h(Icon, { name: 'notes', size: 34 })),
              h('h1', null, t('loadErrorTitle')),
              h('p', null, t('loadErrorBody')),
              h('button', {
                type: 'button', className: 'dsh-notes-primary-button',
                onClick: () => { setQuery(''); setState(loadWorkspace(t)); },
              }, t('retry')))));
      }

      const showFolders = compact ? compactFolderOpen : foldersVisible;
      const showList = !focusMode && (!compact || compactView === 'list');
      const showEditor = !compact || compactView === 'editor' || focusMode;

      return h(React.Fragment, null,
        h('style', null, css),
        h('div', {
        ref: rootRef,
        className: `dsh-notes-root ${!compact && !foldersVisible && !focusMode ? 'dsh-notes-folders-hidden' : ''} ${focusMode ? 'dsh-notes-focus-mode' : ''} ${compact ? 'is-compact' : ''} ${compact && compactView === 'editor' ? 'is-compact-editor' : ''}`,
        style: {
          '--dsh-notes-folder-width': `${preferences.folderWidth}px`,
          '--dsh-notes-list-width': `${preferences.listWidth}px`,
        },
        onKeyDown: onRootKeyDown,
        onPointerOver: event => scheduleTooltip(tooltipButtonFrom(event)),
        onPointerOut: hideTooltipOnLeave,
        onFocus: event => scheduleTooltip(tooltipButtonFrom(event)),
        onBlur: hideTooltipOnLeave,
        onPointerDown: hideTooltip,
        onScrollCapture: hideTooltip,
        'data-locale-revision': localeSnapshot.revision,
      },
      compact && showFolders && h('div', {
        className: 'dsh-notes-compact-backdrop', 'aria-hidden': true,
        onClick: () => setCompactFolderOpen(false),
      }),
      showFolders && !focusMode && h(FolderPane, {
        t, folders: state.folders, notes: state.notes, folderId: state.folderId,
        onSelect: selectFolder, creating: creatingFolder, setCreating: setCreatingFolder, onCreate: createFolder,
        onDeleteFolder: deleteFolder, onRenameFolder: renameFolder, onMoveNote: moveNote,
        onReorderFolders: reorderFolders,
        focusRequest: folderFocusRequest,
        onFocusHandled: () => setFolderFocusRequest(null),
        compact,
        onRequestClose: () => setCompactFolderOpen(false),
        onNotice: showNotice,
        trashCount: (state.trash || []).length,
        onOpenTrash: () => {
          setCompactFolderOpen(false);
          setTrashOpen(true);
        },
      }),
      !compact && showFolders && !focusMode && h(PaneResizer, {
        label: t('resizeFolderPane'),
        width: preferences.folderWidth,
        minimum: 150,
        maximum: 300,
        onResize: folderWidth => setPreferences(current => ({ ...current, folderWidth })),
        onReset: () => setPreferences(current => ({ ...current, folderWidth: DEFAULT_PREFERENCES.folderWidth })),
      }),
      showList && h(NoteList, {
        t, notes: visibleNotes, folders: state.folders, folderId: state.folderId,
        selectedId: state.selectedId, query, setQuery: changeQuery,
        onSelect: selectedId => {
          if (query.trim()) searchOrigin.current = null;
          setState(current => ({ ...current, selectedId }));
          if (compact) setCompactView('editor');
        },
        onNew: () => createNote(), onNewFromSearch: createSearchNote,
        onToggleFolders: toggleFoldersPane, foldersVisible: showFolders, locale, searchRef,
        folderButtonRef: folderToggleRef,
        a11yHidden: compact && compactFolderOpen,
        selectedFocusRequest: listFocusRequest,
        selectedNote,
        onTogglePin: togglePin,
        onDelete: deleteNote,
        sort: preferences.sort,
        onSort: sort => setPreferences(current => ({ ...current, sort })),
      }),
      !compact && showList && h(PaneResizer, {
        label: t('resizeListPane'),
        width: preferences.listWidth,
        minimum: 220,
        maximum: 420,
        onResize: listWidth => setPreferences(current => ({ ...current, listWidth })),
        onReset: () => setPreferences(current => ({ ...current, listWidth: DEFAULT_PREFERENCES.listWidth })),
      }),
      showEditor && h(Editor, {
        key: selectedNote ? selectedNote.id : 'empty', note: selectedNote, t, locale, saveStatus,
        onChange: updateNote, titleInputRef,
        focusMode, onToggleFocus: toggleFocusMode,
        compact, onBack: backToList,
      }),
      deleted && !trashOpen && h('div', {
        className: 'dsh-notes-toast', role: 'status',
        onMouseEnter: () => setUndoHovered(true),
        onMouseLeave: () => setUndoHovered(false),
        onFocusCapture: () => setUndoFocused(true),
        onBlurCapture: event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setUndoFocused(false);
        },
      },
      h('span', null, deleted.kind === 'folder'
        ? deleted.notes.length > 0
          ? t('deletedFolderNotes', { name: deleted.folder.name, count: String(deleted.notes.length) })
          : t('deletedFolder', { name: deleted.folder.name })
        : t('deleted')),
      h('button', { ref: undoButtonRef, type: 'button', onClick: undoDelete }, t('undo'))),
      !deleted && notice && h('div', {
        className: `dsh-notes-toast dsh-notes-notice ${notice.type === 'error' ? 'is-error' : ''}`,
        role: 'status', 'aria-live': 'polite',
      },
      h(Icon, { name: notice.type === 'error' ? 'alert' : 'check', size: 14 }),
      h('span', null, notice.message)),
      trashOpen && h(TrashDialog, {
        t, locale,
        entries: state.trash || [],
        onRestore: restoreTrashEntry,
        onPurge: permanentlyDelete,
        onEmpty: emptyTrash,
        onClose: closeTrash,
      })),
      tooltip && h('div', {
        className: 'dsh-notes-action-tooltip',
        role: 'tooltip',
        style: { left: tooltip.left, top: tooltip.top, transform: tooltip.transform },
      }, tooltip.text));
    }

    function SidebarNotesIcon({ size }) {
      return h(Icon, { name: 'notes', size });
    }

    const css = `
      .dsh-notes-root {
        position: relative;
        display: grid;
        grid-template-columns:
          minmax(150px, var(--dsh-notes-folder-width, 204px))
          5px
          minmax(220px, var(--dsh-notes-list-width, 292px))
          5px
          minmax(0, 1fr);
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-base);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif;
        font-size: 13px;
        line-height: 1.45;
      }
      .dsh-notes-root.dsh-notes-folders-hidden {
        grid-template-columns: minmax(220px, var(--dsh-notes-list-width, 292px)) 5px minmax(0, 1fr);
      }
      .dsh-notes-root.dsh-notes-focus-mode { grid-template-columns: minmax(0, 1fr); }
      .dsh-notes-root.is-compact { grid-template-columns: minmax(0, 1fr); }
      .dsh-notes-root.is-compact .dsh-notes-resizer { display: none; }
      .dsh-notes-root.is-compact .dsh-notes-folders {
        position: absolute;
        inset: 0 auto 0 0;
        z-index: 11;
        width: min(84%, 280px);
      }
      .dsh-notes-compact-backdrop {
        position: absolute;
        inset: 0;
        z-index: 10;
      }
      .dsh-notes-resizer {
        position: relative;
        z-index: 2;
        width: 5px;
        min-height: 0;
        background: transparent;
        cursor: col-resize;
        touch-action: none;
        outline: none;
      }
      .dsh-notes-resizer::after {
        position: absolute;
        top: 0;
        bottom: 0;
        content: "";
        transition: background-color .14s ease, width .14s ease;
      }
      .dsh-notes-root *, .dsh-notes-root *::before, .dsh-notes-root *::after { box-sizing: border-box; }
      .dsh-notes-root button, .dsh-notes-root input, .dsh-notes-root textarea { font: inherit; }
      .dsh-notes-root button { color: inherit; }
      .dsh-notes-root input:focus-visible,
      .dsh-notes-root input:focus,
      .dsh-notes-root textarea:focus-visible,
      .dsh-notes-root textarea:focus {
        outline: none !important;
        box-shadow: none;
      }
      .dsh-notes-root button::-moz-focus-inner,
      .dsh-notes-root input::-moz-focus-inner { border: 0; }
      .dsh-notes-root button:disabled { opacity: .45; }
      .dsh-notes-folders {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
      }
      .dsh-notes-app-heading {
        display: flex;
        align-items: center;
        gap: 9px;
      }
      .dsh-notes-app-icon { display: inline-flex; }
      .dsh-notes-app-heading-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-notes-folder-close { margin-left: auto; }
      .dsh-notes-folder-scroll { flex: 1; min-height: 0; overflow-y: auto; }
      .dsh-notes-folder-row {
        position: relative;
        display: flex;
        align-items: center;
        width: 100%;
        margin: 1px 0;
        background: transparent;
        cursor: default;
      }
      .dsh-notes-folder-select {
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 0;
        border: 0;
        background: transparent;
        text-align: left;
        cursor: default;
      }
      .dsh-notes-folder-row.has-actions .dsh-notes-folder-select { padding-right: 58px; }
      .dsh-notes-folder-icon { display: inline-flex; flex: none; }
      .dsh-notes-folder-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-notes-folder-count { font-variant-numeric: tabular-nums; transition: opacity .12s ease; }
      .dsh-notes-root .dsh-notes-folder-action {
        position: absolute;
        top: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        background: transparent;
        opacity: 0;
        transform: translateY(-50%);
        cursor: default;
      }
      .dsh-notes-folder-row:hover .dsh-notes-folder-count,
      .dsh-notes-folder-row:focus-within .dsh-notes-folder-count { opacity: 0; }
      .dsh-notes-folder-rename {
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 0;
        gap: 8px;
      }
      .dsh-notes-folder-rename-form { flex: 1; min-width: 0; }
      .dsh-notes-folder-rename-form input {
        width: 100%;
        min-width: 0;
        padding: 4px 6px;
        border: 1px solid color-mix(in srgb, var(--dsh-notes-accent) 45%, var(--dsw-alias-border-l2));
        border-radius: 5px;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-layer-1);
        transition: border-color .16s ease, box-shadow .16s ease;
      }
      .dsh-notes-folder-rename-form input[aria-invalid="true"] {
        border-color: var(--dsw-alias-state-error-primary);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
      }
      .dsh-notes-new-folder { display: flex; align-items: center; gap: 7px; margin: 3px 0; }
      .dsh-notes-new-folder input {
        min-width: 0;
        width: 100%;
        padding: 3px 5px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 5px;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-layer-1);
        transition: border-color .16s ease, box-shadow .16s ease;
      }
      .dsh-notes-add-folder {
        display: flex;
        align-items: center;
        gap: 7px;
        width: 100%;
        border: 0;
        background: transparent;
        text-align: left;
        cursor: default;
      }
      .dsh-notes-list {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
      }
      .dsh-notes-list-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .dsh-notes-icon-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        padding: 0;
        border: 0;
        background: transparent;
        cursor: default;
      }
      .dsh-notes-search-wrap {
        display: flex;
        align-items: center;
        transition: border-color .16s ease, box-shadow .16s ease, background-color .16s ease;
      }
      .dsh-notes-search-wrap input {
        flex: 1;
        min-width: 0;
        height: 100%;
        padding: 0;
        border: 0;
        outline: 0 !important;
        background: transparent;
      }
      .dsh-notes-search-wrap input::-webkit-search-cancel-button { display: none; }
      .dsh-notes-list-heading { display: flex; justify-content: space-between; gap: 8px; }
      .dsh-notes-list-heading h1 { min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-notes-list-meta { display: flex; align-items: center; flex: none; gap: 7px; }
      .dsh-notes-sort-control {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        cursor: default;
      }
      .dsh-notes-sort-control select {
        max-width: 96px;
        padding: 1px 2px;
        border: 0;
        outline: none;
        appearance: none;
        color: inherit;
        background: transparent;
        font: inherit;
        cursor: default;
      }
      .dsh-notes-sort-control select:focus-visible { color: var(--dsw-alias-label-primary); }
      .dsh-notes-search-mark {
        border-radius: 2px;
      }
      .dsh-notes-list-scroll { flex: 1; min-height: 0; overflow-y: auto; scrollbar-gutter: stable; }
      .dsh-notes-note-row {
        display: flex;
        flex-direction: column;
        -webkit-user-drag: element;
        width: 100%;
        border: 0;
        background: transparent;
        text-align: left;
        cursor: default;
      }
      .dsh-notes-note-title, .dsh-notes-note-preview { display: flex; align-items: center; min-width: 0; }
      .dsh-notes-note-title > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-notes-note-date { flex: none; font-variant-numeric: tabular-nums; }
      .dsh-notes-note-snippet { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-notes-note-folder { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-notes-list-empty { display: flex; flex-direction: column; align-items: center; text-align: center; }
      .dsh-notes-list-empty > svg { margin-bottom: 13px; }
      .dsh-notes-list-empty strong { color: var(--dsw-alias-label-primary); }
      .dsh-notes-list-empty p { max-width: 210px; }
      .dsh-notes-primary-button {
        padding: 6px 12px;
        border: 0;
        border-radius: 7px;
        background: color-mix(in srgb, var(--dsh-notes-accent) 24%, var(--dsw-alias-bg-layer-1));
        color: var(--dsw-alias-label-primary);
        cursor: default;
      }
      .dsh-notes-editor { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--dsw-alias-bg-base); }
      .dsh-notes-format-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex: none;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .dsh-notes-format-bar::-webkit-scrollbar { display: none; }
      .dsh-notes-format-group { display: flex; align-items: center; flex: none; gap: 2px; }
      .dsh-notes-format-bar > .dsh-notes-format-group:last-child {
        position: sticky;
        right: 0;
        padding-left: 5px;
      }
      .dsh-notes-format-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 0;
        background: transparent;
        line-height: 1;
        cursor: default;
      }
      .dsh-notes-format-button:disabled { opacity: .35; }
      .dsh-notes-format-button svg { display: block; }
      .dsh-notes-strike { text-decoration: line-through; }
      .dsh-notes-find-bar {
        display: flex;
        align-items: center;
        flex: none;
        color: var(--dsw-alias-label-secondary);
      }
      .dsh-notes-find-bar input {
        flex: 1;
        min-width: 0;
        color: var(--dsw-alias-label-primary);
      }
      .dsh-notes-find-count { flex: none; min-width: 56px; color: var(--dsw-alias-label-secondary); text-align: right; font-variant-numeric: tabular-nums; }
      .dsh-notes-find-bar input::-webkit-search-cancel-button { display: none; }
      .dsh-notes-preview-toggle {
        display: inline-flex;
        align-items: center;
        flex: none;
        gap: 5px;
        border: 0;
        background: transparent;
        cursor: default;
      }
      .dsh-notes-writing {
        display: flex;
        flex: 1;
        flex-direction: column;
        width: 100%;
        min-height: 0;
        margin: 0 auto;
      }
      .dsh-notes-focus-mode .dsh-notes-writing { max-width: 840px; padding-top: 38px; }
      .dsh-notes-title-input {
        flex: none;
        width: 100%;
        border: 0;
        color: var(--dsw-alias-label-primary);
        background: transparent;
        transition: box-shadow .16s ease;
      }
      .dsh-notes-body-input {
        flex: 1;
        min-height: 0;
        width: 100%;
        border: 0;
        resize: none;
        color: var(--dsw-alias-label-primary);
        background: transparent;
        tab-size: 2;
      }
      .dsh-notes-preview {
        flex: 1;
        min-height: 0;
        width: 100%;
        margin: 0 auto;
        overflow-y: auto;
      }
      .dsh-notes-focus-mode .dsh-notes-preview { max-width: 840px; padding-top: 38px; }
      .dsh-notes-preview-title {
        color: var(--dsw-alias-label-primary);
      }
      .dsh-notes-preview-content { color: var(--dsw-alias-label-primary); }
      .dsh-notes-preview-content ul, .dsh-notes-preview-content ol { margin: 0 0 14px; padding-left: 24px; }
      .dsh-notes-preview-content li { margin: 3px 0; }
      .dsh-notes-preview-content blockquote p { margin: 0 0 5px; }
      .dsh-notes-preview-content pre {
        margin: 0 0 15px;
        overflow-x: auto;
        font-size: 13px;
        line-height: 1.55;
      }
      .dsh-notes-preview-content a { text-underline-offset: 2px; }
      .dsh-notes-task-list { display: flex; flex-direction: column; gap: 4px; margin: 0 0 15px; }
      .dsh-notes-task-row { display: flex; align-items: flex-start; gap: 9px; }
      .dsh-notes-task-check {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 18px;
        height: 18px;
        margin-top: 4px;
        padding: 0;
        border-radius: 50%;
        background: transparent;
        cursor: default;
      }
      .dsh-notes-task-row.is-checked > span { text-decoration: line-through; }
      .dsh-notes-editor-footer {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .dsh-notes-character-count { margin-left: auto; font-variant-numeric: tabular-nums; }
      .dsh-notes-editor-empty { align-items: center; text-align: center; }
      .dsh-notes-empty-art {
        display: grid;
        place-items: center;
      }
      .dsh-notes-editor-empty h2 { margin: 0; }
      .dsh-notes-storage-error-root { display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; }
      .dsh-notes-storage-error { text-align: center; }
      .dsh-notes-storage-error .dsh-notes-empty-art { margin: 0 auto 16px; }
      .dsh-notes-storage-error h1 { margin: 0; }
      .dsh-notes-toast {
        position: absolute;
        display: flex;
        align-items: center;
        animation: dsh-notes-toast-in .16s ease-out;
      }
      .dsh-notes-toast > svg { flex: none; }
      .dsh-notes-toast button { border: 0; background: transparent; }
      @keyframes dsh-notes-toast-in {
        from { opacity: 0; transform: translateY(5px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @media (max-width: 1050px) {
        .dsh-notes-root {
          grid-template-columns: minmax(150px, min(var(--dsh-notes-folder-width, 204px), 176px)) 5px minmax(220px, min(var(--dsh-notes-list-width, 292px), 246px)) 5px minmax(0, 1fr);
        }
        .dsh-notes-root.dsh-notes-folders-hidden {
          grid-template-columns: minmax(220px, min(var(--dsh-notes-list-width, 292px), 250px)) 5px minmax(0, 1fr);
        }
      }
      @media (max-width: 760px) {
        .dsh-notes-root {
          grid-template-columns: minmax(144px, 158px) 5px minmax(188px, 212px) 5px minmax(0, 1fr);
        }
        .dsh-notes-root.dsh-notes-folders-hidden {
          grid-template-columns: minmax(188px, 220px) 5px minmax(0, 1fr);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .dsh-notes-root *, .dsh-notes-root *::before, .dsh-notes-root *::after {
          scroll-behavior: auto !important;
          animation-duration: .01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: .01ms !important;
        }
      }

      /* DSH visual alignment: same type scale, surfaces, radii, hover/focus states
         and control geometry as the host's first-level pages. */
      .dsh-notes-root {
        --dsh-notes-accent: var(--dsw-alias-state-business-primary);
        font-family: var(--dsw-font-family);
        font-size: 14px;
        line-height: 1.6;
      }
      .dsh-notes-root button { cursor: pointer; }
      .dsh-notes-root button:disabled { cursor: default; }
      .dsh-notes-root button:focus-visible {
        outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)) !important;
        outline-offset: 1px;
        box-shadow: none;
      }
      .dsh-notes-root .dsh-notes-note-row:focus-visible,
      .dsh-notes-root .dsh-notes-folder-select:focus-visible { outline-offset: -2px; }
      .dsh-notes-root .dsh-notes-title-input:focus-visible,
      .dsh-notes-root .dsh-notes-body-input:focus-visible {
        outline: none !important;
        box-shadow: none;
      }
      .dsh-notes-folders { background: var(--dsw-specific-sidebar-fill); }
      .dsh-notes-app-heading {
        min-height: 44px;
        padding: 0 12px 0 16px;
        font-size: 14px;
        font-weight: 500;
        letter-spacing: 0;
      }
      .dsh-notes-app-heading-title { font-weight: 500; }
      .dsh-notes-app-icon { color: var(--dsw-alias-label-secondary); }
      .dsh-notes-folder-scroll { padding: 4px 8px 8px; }
      .dsh-notes-section-label {
        padding: 8px 8px 4px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 13px;
        font-weight: 500;
        letter-spacing: 0;
        text-transform: none;
      }
      .dsh-notes-folder-row {
        min-height: 34px;
        border-radius: var(--dsw-radius-sm);
      }
      .dsh-notes-folder-row.is-dragging { opacity: 0.45; }
      .dsh-notes-folder-row.is-folder-drop-before::before,
      .dsh-notes-folder-row.is-folder-drop-after::after {
        position: absolute;
        right: 8px;
        left: 8px;
        z-index: 3;
        height: 2px;
        border-radius: 1px;
        background: var(--dsw-alias-state-business-primary);
        content: '';
        pointer-events: none;
      }
      .dsh-notes-folder-row.is-folder-drop-before::before { top: -2px; }
      .dsh-notes-folder-row.is-folder-drop-after::after { bottom: -2px; }
      .dsh-notes-folder-select {
        min-height: 34px;
        gap: 8px;
        padding: 6px 8px;
        border-radius: var(--dsw-radius-sm);
        font-size: 14px;
        line-height: 20px;
      }
      .dsh-notes-folder-row:hover,
      .dsh-notes-folder-row.is-selected { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-notes-folder-row.is-selected { box-shadow: none; }
      .dsh-notes-folder-icon { color: var(--dsw-alias-label-tertiary); }
      .dsh-notes-folder-row.is-selected .dsh-notes-folder-icon { color: var(--dsw-alias-label-secondary); }
      .dsh-notes-folder-name { font-size: 14px; line-height: 20px; }
      .dsh-notes-trash-folder-row {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 0.5px solid var(--dsw-alias-border-l3);
      }
      .dsh-notes-trash-folder-row:hover .dsh-notes-folder-count { opacity: 1; }
      .dsh-notes-trash-link .dsh-notes-folder-name { color: var(--dsw-alias-label-secondary); }
      .dsh-notes-folder-count {
        position: absolute;
        top: 50%;
        right: 9px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 16px;
        transform: translateY(-50%);
        pointer-events: none;
      }
      .dsh-notes-root .dsh-notes-folder-action {
        width: 28px;
        height: 28px;
        border-radius: var(--dsw-radius-sm);
        color: var(--dsw-alias-label-tertiary);
      }
      /* 仅在支持悬停的设备上做“悬停才显示”：键盘通过 :focus-within 同样可达。 */
      @media (hover: hover) {
        .dsh-notes-folder-row:not(:hover):not(:focus-within) .dsh-notes-folder-action {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }
        .dsh-notes-folder-row:not(:hover):not(:focus-within) .dsh-notes-folder-count { opacity: 1; }
      }
      .dsh-notes-folder-row:hover .dsh-notes-folder-action,
      .dsh-notes-folder-row:focus-within .dsh-notes-folder-action {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .dsh-notes-folder-edit { right: 32px; }
      .dsh-notes-folder-delete { right: 4px; }
      .dsh-notes-folder-edit svg { transform: translateX(2px); }
      .dsh-notes-folder-delete svg,
      .dsh-notes-folder-confirm svg { transform: translateX(-2px); }
      .dsh-notes-folder-edit:hover,
      .dsh-notes-folder-edit:focus-visible,
      .dsh-notes-folder-delete:hover,
      .dsh-notes-folder-delete:focus-visible {
        color: var(--dsw-alias-label-primary);
        background: transparent;
      }
      .dsh-notes-root .dsh-notes-folder-confirm {
        right: 4px;
        opacity: 1;
        color: var(--dsw-alias-state-error-primary);
        background: transparent;
        box-shadow: none;
      }
      .dsh-notes-folder-confirm:hover,
      .dsh-notes-folder-confirm:focus-visible {
        color: var(--dsw-alias-state-error-secondary);
        background: transparent;
      }
      .dsh-notes-folder-row.is-confirming .dsh-notes-folder-count { opacity: 0; }
      .dsh-notes-folder-row.is-confirming .dsh-notes-folder-confirm { opacity: 1; }
      .dsh-notes-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
        border: 0;
      }
      .dsh-notes-folder-row.is-drop-target {
        background: var(--dsw-alias-interactive-bg-active);
        box-shadow: inset 0 0 0 0.5px var(--dsw-alias-state-business-primary);
      }
      .dsh-notes-folder-rename { padding: 4px 8px; }
      .dsh-notes-folder-rename-form input,
      .dsh-notes-new-folder input {
        height: 30px;
        padding: 0 8px;
        border: 0.5px solid var(--dsw-alias-border-l3);
        border-radius: var(--dsw-radius-sm);
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
      }
      .dsh-notes-folder-rename-form input:focus-visible,
      .dsh-notes-new-folder input:focus-visible {
        border-color: var(--dsw-alias-state-business-primary);
        box-shadow: none;
      }
      /* 错误态必须覆盖聚焦态的蓝色描边，否则用户在提交失败时看不到任何提示。 */
      .dsh-notes-folder-rename-form input:focus-visible[aria-invalid="true"],
      .dsh-notes-new-folder input:focus-visible[aria-invalid="true"] {
        border-color: var(--dsw-alias-state-error-primary);
        box-shadow: none;
      }
      .dsh-notes-new-folder { padding: 4px 8px; color: var(--dsw-alias-label-tertiary); }
      .dsh-notes-folder-footer { padding: 8px; border-top: 0.5px solid var(--dsw-alias-border-l3); }
      .dsh-notes-add-folder {
        min-height: 32px;
        padding: 0 8px;
        border-radius: var(--dsw-radius-sm);
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 20px;
      }
      .dsh-notes-add-folder:hover:not(:disabled) {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dsh-notes-list { position: relative; background: var(--dsw-alias-bg-base); }
      .dsh-notes-list-toolbar { min-height: 44px; padding: 8px; }
      .dsh-notes-list-actions { display: flex; align-items: center; gap: 2px; }
      .dsh-notes-list-actions-divider { width: 0.5px; height: 14px; margin: 0 3px; background: var(--dsw-alias-border-l3); }
      .dsh-notes-icon-button {
        width: 28px;
        height: 28px;
        border-radius: var(--dsw-radius-sm);
        color: var(--dsw-alias-label-tertiary);
      }
      .dsh-notes-icon-button:hover:not(:disabled) {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dsh-notes-icon-button.is-active,
      .dsh-notes-compose { color: var(--dsw-alias-state-business-primary); }
      .dsh-notes-list-actions .dsh-notes-list-delete { color: var(--dsw-alias-label-primary); }
      .dsh-notes-root .dsh-notes-list-actions .dsh-notes-list-delete:disabled { opacity: 1; }
      .dsh-notes-list-actions .dsh-notes-list-delete:hover,
      .dsh-notes-list-actions .dsh-notes-list-delete:focus-visible {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dsh-notes-list-actions .dsh-notes-list-delete.is-confirming {
        color: var(--dsw-alias-state-error-primary);
        background: var(--dsw-alias-interactive-bg-hover);
        box-shadow: none;
      }
      .dsh-notes-list-actions .dsh-notes-list-delete.is-confirming:hover,
      .dsh-notes-list-actions .dsh-notes-list-delete.is-confirming:focus-visible {
        color: var(--dsw-alias-state-error-secondary);
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dsh-notes-search-wrap {
        height: 36px;
        margin: 0 12px 10px;
        gap: 8px;
        padding: 0 10px;
        border: 0.5px solid var(--dsw-alias-border-l3);
        border-radius: var(--dsw-radius-md);
        color: var(--dsw-alias-label-tertiary);
        background: transparent;
      }
      .dsh-notes-search-wrap:hover { border-color: var(--dsw-alias-border-l2); }
      .dsh-notes-search-wrap:focus-within {
        border-color: var(--dsw-alias-state-business-primary);
        background: transparent;
        box-shadow: none;
      }
      .dsh-notes-search-wrap input { color: var(--dsw-alias-label-primary); font-size: 13px; }
      .dsh-notes-search-wrap input::placeholder { color: var(--dsw-alias-label-caption); }
      .dsh-notes-search-clear { width: 28px; height: 28px; }
      .dsh-notes-list-heading { align-items: center; padding: 2px 16px 10px; }
      .dsh-notes-list-heading h1 {
        font-size: 20px;
        line-height: 28px;
        font-weight: 500;
        letter-spacing: 0;
      }
      .dsh-notes-list-meta { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 20px; }
      .dsh-notes-sort-control {
        height: 28px;
        padding: 0 8px;
        border-radius: 14px;
        color: var(--dsw-alias-label-tertiary);
      }
      .dsh-notes-sort-control:hover,
      .dsh-notes-sort-control:focus-within {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-interactive-bg-hover);
        box-shadow: none;
      }
      .dsh-notes-sort-control select { font-size: 12px; line-height: 20px; }
      .dsh-notes-list-scroll { padding: 0 8px 16px; }
      .dsh-notes-note-group { display: flex; flex-direction: column; gap: 2px; }
      .dsh-notes-list-section {
        margin: 10px 8px 4px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 13px;
        font-weight: 500;
        letter-spacing: 0;
      }
      .dsh-notes-note-row-wrap { position: relative; z-index: 0; width: 100%; }
      .dsh-notes-note-row-wrap:hover,
      .dsh-notes-note-row-wrap:focus-within { z-index: 5; }
      .dsh-notes-note-row {
        min-height: 60px;
        gap: 2px;
        margin: 0;
        padding: 8px 44px 8px 10px;
        border-radius: var(--dsw-radius-md);
        transition: background-color .1s ease;
      }
      .dsh-notes-note-row:hover,
      .dsh-notes-note-row-wrap:hover .dsh-notes-note-row,
      .dsh-notes-note-row.is-selected { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-notes-note-row.is-selected { box-shadow: none; }
      .dsh-notes-note-title { gap: 6px; font-size: 14px; font-weight: 500; line-height: 20px; }
      .dsh-notes-root .dsh-notes-note-pin-action {
        position: absolute;
        top: 4px;
        right: 6px;
        z-index: 2;
        display: none;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: var(--dsw-radius-sm);
        background: transparent;
        color: var(--dsw-alias-label-tertiary);
        cursor: pointer;
        transition: color .12s ease, background-color .12s ease;
      }
      .dsh-notes-note-row-wrap:hover .dsh-notes-note-pin-action,
      .dsh-notes-note-row-wrap:focus-within .dsh-notes-note-pin-action,
      .dsh-notes-note-pin-action.is-pinned { display: inline-flex; }
      .dsh-notes-note-pin-action.is-pinned { color: var(--dsw-alias-label-tertiary); }
      .dsh-notes-note-pin-action:hover,
      .dsh-notes-note-pin-action:focus-visible {
        color: var(--dsw-alias-label-primary);
        background: transparent;
      }
      .dsh-notes-note-pin-action:focus-visible { outline-offset: -2px; }
      .dsh-notes-note-preview { gap: 6px; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; }
      .dsh-notes-note-date { font-size: 12px; line-height: 20px; }
      .dsh-notes-note-folder { color: var(--dsw-alias-label-caption); font-size: 12px; line-height: 20px; }
      .dsh-notes-search-mark {
        color: inherit;
        background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent);
      }
      .dsh-notes-list-empty { padding: 40px 16px 20px; color: var(--dsw-alias-label-tertiary); }
      .dsh-notes-list-empty > svg { color: var(--dsw-alias-label-tertiary); }
      .dsh-notes-list-empty strong { font-size: 14px; line-height: 20px; font-weight: 500; }
      .dsh-notes-list-empty p { margin: 4px 0 16px; font-size: 13px; line-height: 20px; }
      .dsh-notes-root .dsh-notes-primary-button {
        width: auto;
        min-width: 160px;
        max-width: 100%;
        height: 38px;
        padding: 8px 12px;
        border: 0.5px solid var(--dsw-alias-border-l3);
        border-radius: var(--dsw-radius-md);
        background: var(--dsw-alias-button-elevated-fill);
        color: var(--dsw-alias-label-primary);
        font-size: 14px;
        line-height: 22px;
        font-weight: 500;
      }
      .dsh-notes-root .dsh-notes-primary-button:hover { background: var(--dsw-alias-button-floating-hover); }
      .dsh-notes-root .dsh-notes-list-empty .dsh-notes-primary-button {
        width: auto;
        min-width: 160px;
        max-width: 100%;
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dsh-notes-root .dsh-notes-list-empty .dsh-notes-primary-button:hover {
        background: var(--dsw-alias-interactive-bg-active);
      }
      .dsh-notes-resizer::after { left: 0; width: 0.5px; background: var(--dsw-alias-border-l3); }
      .dsh-notes-resizer:hover::after,
      .dsh-notes-resizer:focus-visible::after { width: 1px; background: var(--dsw-alias-state-business-primary); }
      .dsh-notes-format-bar {
        min-height: 44px;
        gap: 8px;
        padding: 6px 12px;
        border-bottom: 0.5px solid var(--dsw-alias-border-l3);
      }
      .dsh-notes-format-bar > .dsh-notes-format-group:last-child { background: var(--dsw-alias-bg-base); }
      .dsh-notes-format-button {
        min-width: 28px;
        height: 28px;
        padding: 0 5px;
        border-radius: var(--dsw-radius-sm);
        color: var(--dsw-alias-label-tertiary);
        font-size: 13px;
      }
      .dsh-notes-format-button:hover:not(:disabled) {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dsh-notes-format-button.is-active {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-interactive-bg-hover);
        box-shadow: none;
      }
      .dsh-notes-format-button em { font-family: inherit; font-size: 13px; }
      .dsh-notes-format-button strong { font-size: 13px; }
      .dsh-notes-format-heading {
        display: inline-flex;
        align-items: flex-start;
        font-size: 13px;
        font-weight: 500;
        line-height: 14px;
      }
      .dsh-notes-format-heading sup {
        position: relative;
        top: -2px;
        margin-left: 1px;
        font-size: 8px;
        font-weight: 500;
        line-height: 1;
      }
      .dsh-notes-strike { font-size: 13px; }
      .dsh-notes-format-divider { width: 0.5px; height: 14px; margin: 0 4px; background: var(--dsw-alias-border-l3); }
      .dsh-notes-preview-toggle {
        height: 28px;
        padding: 0 10px;
        border-radius: 14px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 13px;
      }
      .dsh-notes-preview-toggle:hover,
      .dsh-notes-preview-toggle.is-active {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dsh-notes-find-bar {
        min-height: 44px;
        gap: 6px;
        padding: 6px 12px;
        border-bottom: 0.5px solid var(--dsw-alias-border-l3);
        background: var(--dsw-alias-bg-base);
      }
      .dsh-notes-find-bar input {
        height: 32px;
        padding: 0 8px;
        border: 0.5px solid var(--dsw-alias-border-l3);
        border-radius: var(--dsw-radius-sm);
        background: var(--dsw-alias-bg-base);
        font-size: 13px;
      }
      .dsh-notes-find-bar input:focus-visible {
        border-color: var(--dsw-alias-state-business-primary);
        box-shadow: none;
      }
      .dsh-notes-find-count { font-size: 12px; line-height: 20px; }
      .dsh-notes-find-bar .dsh-notes-icon-button { width: 28px; height: 28px; }
      .dsh-notes-writing {
        max-width: 760px;
        padding: clamp(20px, 4vw, 32px) clamp(20px, 4vw, 32px) 24px;
        transition: none;
      }
      .dsh-notes-writing:focus-within { box-shadow: none; }
      .dsh-notes-title-input {
        padding: 0 0 16px;
        font-size: 20px;
        line-height: 28px;
        font-weight: 500;
        letter-spacing: 0;
        caret-color: var(--dsw-alias-state-business-primary);
      }
      .dsh-notes-body-input {
        padding: 0 0 24px;
        font-size: 14px;
        line-height: 1.7;
        caret-color: var(--dsw-alias-state-business-primary);
      }
      .dsh-notes-title-input::placeholder,
      .dsh-notes-body-input::placeholder {
        color: var(--dsw-alias-label-tertiary);
        opacity: 1;
      }
      .dsh-notes-editor-footer {
        min-height: 32px;
        padding: 0 16px;
        border-top: 0.5px solid var(--dsw-alias-border-l3);
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 20px;
      }
      .dsh-notes-footer-status {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsh-notes-footer-status.is-error { color: var(--dsw-alias-state-error-primary); }
      .dsh-notes-editor-date {
        flex: none;
        margin-left: 8px;
        padding-left: 12px;
        border-left: 0.5px solid var(--dsw-alias-border-l3);
        white-space: nowrap;
      }
      .dsh-notes-character-count { flex: none; }
      .dsh-notes-preview { max-width: 760px; padding: clamp(20px, 4vw, 32px) clamp(20px, 4vw, 32px) 24px; }
      /* 阅读区不用整块焦点框：只保留一条细顶线表明键盘焦点，避免大面积蓝框。 */
      .dsh-notes-preview:focus-visible {
        outline: none;
        box-shadow: inset 0 1px 0 0 color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);
      }
      .dsh-notes-preview-title {
        margin: 0 0 16px;
        font-size: 20px;
        line-height: 28px;
        font-weight: 500;
        letter-spacing: 0;
      }
      .dsh-notes-preview-content { font-size: 14px; line-height: 1.7; }
      .dsh-notes-preview-content h1 { margin: 24px 0 8px; font-size: 20px; line-height: 28px; font-weight: 500; }
      .dsh-notes-preview-content h2 { margin: 20px 0 8px; font-size: 16px; line-height: 24px; font-weight: 500; }
      .dsh-notes-preview-content h3,
      .dsh-notes-preview-content h4 { margin: 16px 0 6px; font-size: 14px; line-height: 22px; font-weight: 500; }
      .dsh-notes-preview-content p { margin: 0 0 12px; }
      .dsh-notes-preview-content a { color: var(--dsw-alias-link); }
      .dsh-notes-preview-content hr { margin: 20px 0; border: 0; border-top: 0.5px solid var(--dsw-alias-border-l3); }
      .dsh-notes-preview-empty { color: var(--dsw-alias-label-tertiary); font-size: 13px; }
      .dsh-notes-preview-content blockquote {
        margin: 4px 0 14px;
        padding: 0 0 0 12px;
        border-left: 2px solid var(--dsw-alias-state-business-primary);
        color: var(--dsw-alias-label-tertiary);
      }
      .dsh-notes-inline-code {
        padding: 1px 4px;
        border-radius: var(--dsw-radius-xs);
        background: var(--dsw-alias-markdown-inline-code);
        font-family: var(--ds-font-family-code);
        font-size: 0.92em;
      }
      .dsh-notes-preview-content pre {
        padding: 12px;
        border: 0.5px solid var(--dsw-alias-border-l3);
        border-radius: var(--dsw-radius-sm);
        background: var(--dsw-alias-markdown-code-block);
      }
      .dsh-notes-task-check {
        border: 1px solid var(--dsw-alias-border-l3);
        color: var(--dsw-alias-label-on-color);
      }
      .dsh-notes-task-row.is-checked .dsh-notes-task-check {
        border-color: var(--dsw-alias-state-business-primary);
        background: var(--dsw-alias-state-business-primary);
      }
      .dsh-notes-task-row.is-checked > span { color: var(--dsw-alias-label-tertiary); }
      .dsh-notes-editor-empty { justify-content: center; padding: 32px 24px; }
      .dsh-notes-empty-art {
        width: 48px;
        height: 48px;
        margin-bottom: 8px;
        border-radius: 0;
        color: var(--dsw-alias-label-tertiary);
        background: transparent;
      }
      .dsh-notes-editor-empty h2 { font-size: 14px; line-height: 20px; font-weight: 500; }
      .dsh-notes-editor-empty p { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; }
      .dsh-notes-editor-empty .dsh-notes-primary-button { margin-top: 16px; }
      .dsh-notes-action-tooltip {
        position: fixed;
        z-index: 1000;
        max-width: min(320px, calc(100vw - 16px));
        padding: 5px 9px;
        border-radius: var(--dsw-radius-sm);
        background: var(--dsw-alias-hovercard-bg);
        color: var(--dsw-alias-hovercard-label-primary);
        font-size: 13px;
        font-weight: 400;
        line-height: 18px;
        white-space: normal;
        box-shadow: var(--dsw-elevation-panel);
        pointer-events: none;
        animation: dsh-notes-tooltip-in .12s ease-out;
      }
      @keyframes dsh-notes-tooltip-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .dsh-notes-trash-backdrop {
        position: absolute;
        inset: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: var(--dsw-alias-bg-mask-1);
        backdrop-filter: var(--dsw-mask-blur);
      }
      .dsh-notes-trash-dialog {
        display: flex;
        flex-direction: column;
        width: min(620px, 100%);
        max-height: min(680px, calc(100% - 40px));
        overflow: hidden;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        box-shadow: var(--dsw-elevation-prominent);
      }
      .dsh-notes-trash-header {
        display: flex;
        flex: none;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        padding: 18px 18px 14px;
        border-bottom: 0.5px solid var(--dsw-alias-border-l3);
      }
      .dsh-notes-trash-header > div { min-width: 0; }
      .dsh-notes-trash-header h2 { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; }
      .dsh-notes-trash-header p { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; }
      .dsh-notes-trash-close { flex: none; width: 28px; height: 28px; }
      .dsh-notes-trash-list {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 2px;
        min-height: 0;
        padding: 8px;
        overflow-y: auto;
        scrollbar-width: auto;
        scrollbar-color: auto;
        --dsh-scrollbar-width: 9px;
        --dsh-scrollbar-thumb-border: 2px;
      }
      .dsh-notes-trash-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        min-width: 0;
        padding: 9px 10px;
        border-radius: var(--dsw-radius-md);
      }
      .dsh-notes-trash-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-notes-trash-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 24px;
        height: 24px;
        color: var(--dsw-alias-label-tertiary);
      }
      .dsh-notes-trash-content {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 2px;
        min-width: 180px;
      }
      .dsh-notes-trash-content strong {
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        font-size: 14px;
        line-height: 20px;
        font-weight: 500;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsh-notes-trash-meta {
        overflow: hidden;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsh-notes-trash-actions {
        display: flex;
        flex: none;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 4px;
        margin-left: auto;
      }
      .dsh-notes-trash-restore,
      .dsh-notes-trash-purge,
      .dsh-notes-trash-empty-button {
        height: 28px;
        padding: 0 10px;
        border: 0;
        border-radius: var(--dsw-radius-sm);
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 18px;
        white-space: nowrap;
        cursor: pointer;
      }
      .dsh-notes-trash-restore:hover,
      .dsh-notes-trash-restore:focus-visible,
      .dsh-notes-trash-purge:hover,
      .dsh-notes-trash-purge:focus-visible {
        background: var(--dsw-alias-interactive-bg-hover);
        color: var(--dsw-alias-label-primary);
      }
      .dsh-notes-trash-purge,
      .dsh-notes-trash-empty-button { color: var(--dsw-alias-state-error-primary); }
      .dsh-notes-trash-purge:hover,
      .dsh-notes-trash-purge:focus-visible,
      .dsh-notes-trash-purge.is-confirming,
      .dsh-notes-trash-empty-button:hover,
      .dsh-notes-trash-empty-button:focus-visible,
      .dsh-notes-trash-empty-button.is-confirming {
        background: var(--dsw-alias-interactive-bg-hover-danger);
        color: var(--dsw-alias-state-error-secondary);
      }
      .dsh-notes-trash-footer {
        display: flex;
        flex: none;
        align-items: center;
        justify-content: flex-end;
        padding: 10px 16px;
        border-top: 0.5px solid var(--dsw-alias-border-l3);
      }
      .dsh-notes-trash-empty-button {
        height: auto;
        min-height: 28px;
        padding: 5px 10px;
        white-space: normal;
        text-align: center;
      }
      .dsh-notes-trash-empty {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        min-height: 220px;
        padding: 36px 20px;
        color: var(--dsw-alias-label-tertiary);
        text-align: center;
      }
      .dsh-notes-trash-empty strong { color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 20px; font-weight: 500; }
      .dsh-notes-trash-empty p { margin: 0; font-size: 13px; line-height: 20px; }
      .dsh-notes-toast {
        right: 16px;
        bottom: 16px;
        z-index: 40;
        gap: 12px;
        padding: 8px 12px;
        border: 0;
        border-radius: var(--dsw-radius-md);
        background: var(--dsw-alias-toast-bg);
        color: var(--dsw-alias-toast-label);
        font-size: 13px;
        line-height: 20px;
        box-shadow: var(--dsw-elevation-panel);
      }
      .dsh-notes-toast > svg { color: var(--dsw-alias-toast-label); }
      .dsh-notes-toast button {
        padding: 2px 6px;
        border-radius: var(--dsw-radius-xs);
        color: var(--dsw-alias-toast-action);
        font-size: 13px;
        font-weight: 500;
      }
      .dsh-notes-toast button:hover { background: color-mix(in srgb, var(--dsw-alias-toast-label) 10%, transparent); }
      .dsh-notes-notice.is-error > svg { color: var(--dsw-alias-state-error-secondary); }
      .dsh-notes-storage-error { max-width: 420px; padding: 32px 24px; }
      .dsh-notes-storage-error h1 { font-size: 20px; line-height: 28px; font-weight: 500; }
      .dsh-notes-storage-error p { margin: 8px 0 20px; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; }
      .dsh-notes-root.is-compact .dsh-notes-folders {
        border-right: 0.5px solid var(--dsw-alias-border-l3);
        box-shadow: var(--dsw-elevation-prominent);
      }
      .dsh-notes-compact-backdrop { background: var(--dsw-alias-bg-mask-2); }
      .dsh-notes-folder-scroll,
      .dsh-notes-list-scroll,
      .dsh-notes-preview,
      .dsh-notes-body-input {
        scrollbar-width: auto;
        scrollbar-color: auto;
        --dsh-scrollbar-width: 9px;
        --dsh-scrollbar-thumb-border: 2px;
      }
      /* 触摸/无悬停设备没有 hover 事件：操作按钮常显，计数让位。 */
      @media (hover: none) {
        .dsh-notes-root .dsh-notes-note-pin-action { display: inline-flex; }
        .dsh-notes-root .dsh-notes-folder-row .dsh-notes-folder-action {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }
        .dsh-notes-root .dsh-notes-folder-row .dsh-notes-folder-count { opacity: 0; }
      }
      @media (max-width: 767px) {
        .dsh-notes-list-heading { padding-inline: 12px; }
        .dsh-notes-search-wrap { margin-inline: 8px; }
        .dsh-notes-writing,
        .dsh-notes-preview { padding-inline: 20px; }
        .dsh-notes-list-meta > span, .dsh-notes-editor-date, .dsh-notes-preview-toggle span { display: none; }
        .dsh-notes-format-bar { gap: 4px; padding-inline: 8px; }
        .dsh-notes-format-divider { margin-inline: 2px; }
        .dsh-notes-trash-backdrop { padding: 12px; }
        .dsh-notes-trash-dialog { max-height: calc(100% - 24px); }
        .dsh-notes-trash-header { padding: 14px 14px 12px; }
        .dsh-notes-trash-row { padding: 8px; gap: 10px; }
      }
    `;

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const disposeEn = ctx.locale.register(NAMESPACE, 'en', en);
          const disposeZh = ctx.locale.register(NAMESPACE, 'zh', zh);
          return () => { disposeEn(); disposeZh(); };
        }, 'dsh-notes: locales');
        const t = ctx.locale.bind(NAMESPACE);
        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, label: () => t('panel'),
        }, () => h(NotesApp, { ctx, t }))), 'dsh-notes: main panel');
        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 20, label: () => t('panel'),
        }, SidebarNotesIcon)), 'dsh-notes: sidebar entry');
      },
    };
  },
});
