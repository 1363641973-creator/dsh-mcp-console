/**
 * Browser half of the MCP console bundle: the `MCP` tab of the Web Plugins
 * page.
 *
 * The tab is a management surface over the shipped `dsh-mcp-manager` row: it
 * reads the configured entries through the `settings` Remote (namespace of
 * that row), streams live per-server status through `mcpManager.watch`, and
 * writes add/edit/remove/enable changes back through `settings.mutate`. No
 * second operation implementation lives here — the Remotes are the Host
 * operations, and this file only presents them.
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-mcp-console',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    /** Locale namespace this plugin owns. */
    const NS = 'mcpConsole'
    /** Tab id inside the page's `plugins.tab` ledger. */
    const TAB_ID = 'mcp'
    /** Identity shared by the sidebar entry and the main panel it opens. */
    const PANEL_ID = 'mcp'
    /** Settings namespace of the shipped MCP manager row. */
    const MCP_NS = 'mcp-manager'
    /** Server-key rule the manager enforces at write time. */
    const NAME_PATTERN = /^[A-Za-z0-9_-]{1,32}$/

    // ── copy ────────────────────────────────────────────────────────────────

    const ZH = {
      tabLabel: 'MCP',
      panel: 'MCP 控制台',
      pageIntro: '管理这一台 Host 上的 MCP 服务器：查看连接状态，添加、启用、停用、重启、测试和删除。',
      searchPlaceholder: '搜索 MCP',
      addServer: '添加服务器',
      refresh: '刷新',
      summary: '共 {total} 个服务器，{online} 个已连接',
      configuredTitle: '已配置',
      configuredHint: '由 MCP 管理器（dsh-mcp-manager）托管，改动立即生效。',
      catalogTitle: '服务器目录',
      catalogHint: '常用 MCP 服务器，一键填入表单；添加前可以改命令、参数或地址。',
      loading: '正在读取 MCP 配置…',
      unavailable: '当前 Host 没有挂载 MCP 管理器，无法管理服务器。请确认 mcp-manager 行处于启用状态。',
      unavailableShort: 'MCP 配置不可用',
      readFailed: '读取配置失败：{message}',
      retry: '重试',
      emptyConfigured: '还没有配置 MCP 服务器。从下面的目录挑一个，或者手动添加。',
      noMatch: '没有匹配的服务器。',
      statusConnected: '已连接 · {tools} 个工具',
      statusConnecting: '连接中',
      statusReconnecting: '重连中 · 第 {attempt}/{max} 次',
      statusWaiting: '等待凭据',
      statusDisabled: '已停用',
      statusStopped: '已停止重试',
      statusFailed: '连接失败',
      statusClosed: '已关闭',
      statusCleanup: '清理未完成',
      statusIdle: '未运行',
      statusRegistered: '插件注册',
      statusDetail: '{message}',
      transportLocal: '本地',
      transportRemote: '远程',
      actionRestart: '重启',
      actionProbe: '测试',
      actionRemove: '删除',
      actionRemoveConfirm: '确认删除',
      actionEdit: '编辑',
      probeRunning: '正在测试…',
      probeOk: '测试通过：{tools} 个工具 · {ms} ms',
      probeFail: '测试未通过（{stage}）：{message}',
      probeStageConnect: '连接',
      probeStageList: '列举工具',
      added: '已添加 {name}',
      removed: '已删除 {name}',
      enabledNotice: '已启用 {name}',
      disabledNotice: '已停用 {name}',
      restarted: '已重启 {name}',
      saved: '已保存 {name}',
      writeFailed: '写入失败：{message}',
      actionFailed: '操作失败：{message}',
      registeredHint: '这个服务器由插件注册，界面只能重启或测试。',
      readOnlyNotice: '当前配置为只读（writable=false），因此只能查看、重启和测试。',
      streamFailed: '状态推送已断开，下面的状态可能不是最新的。',
      streamRetry: '重新订阅',
      statusRetained: '删除残留',
      statusNoReconnect: '连接断开（未重连）',
      statusUnclosed: '上一代未关闭',
      probeFailRequest: '测试请求失败：{message}',
      noteRestartDisabled: '该服务器已停用，先启用再重启。',
      missingCredential: '缺少凭据：{names}',
      fillCredential: '填入凭据',
      credTitle: '填入凭据 {name}',
      credValue: '凭据值',
      credValueHint: '粘贴令牌后保存，值会写进凭据库；界面不会回显已保存的值。',
      credValueRequired: '请填写凭据值。',
      credSaved: '凭据已保存：{name}',
      credSaveFailed: '凭据保存失败：{message}',
      credConfigured: '已配置',
      credRestarting: '已用新凭据重启 {name}',
      discardHint: '再按一次 Esc 放弃未保存的更改。',
      formAddTitle: '添加 MCP 服务器',
      formEditTitle: '编辑 {name}',
      fieldName: '名称',
      nameHint: '字母、数字、下划线或连字符，1–32 个字符；它就是工具名前缀 mcp__<名称>__。',
      fieldTransport: '连接方式',
      transportStdio: '本地命令',
      transportHttp: '远程地址',
      fieldCommand: '命令',
      fieldArgs: '参数',
      argsHint: '每行一个参数。',
      fieldCwd: '工作目录（可选）',
      fieldUrl: '地址',
      fieldHeaders: '请求头（可选）',
      fieldEnv: '环境变量（可选）',
      pairsHint: '每行一个，格式 NAME=VALUE；值里可以用 ${credential:名称} 引用凭据。',
      fieldEnabled: '启用',
      save: '保存',
      saving: '保存中…',
      cancel: '取消',
      nameInvalid: '名称只能包含字母、数字、下划线和连字符，长度为 1–32。',
      nameTaken: '已存在同名服务器。',
      commandRequired: '请填写命令。',
      urlRequired: '请填写以 http:// 或 https:// 开头的地址。',
      pairsInvalid: '「{name}」的第 {line} 行不是 NAME=VALUE 格式。',
      catalogAdded: '已添加',
      catFilesystemTitle: '文件系统',
      catFilesystemDesc: '在指定目录内浏览、读取、写入和搜索文件。把最后一个参数改成要开放的目录。',
      catMemoryTitle: '知识图谱记忆',
      catMemoryDesc: '用本地知识图谱跨会话保存实体、关系和观察记录，适合长期记忆。',
      catFetchTitle: '网页抓取',
      catFetchDesc: '抓取网页并转成适合模型阅读的 Markdown。需要本机装有 uv / uvx。',
      catSequentialTitle: '顺序思考',
      catSequentialDesc: '把复杂的推理拆成可回看的步骤，减少一次跳到结论的错误。',
      catGithubTitle: 'GitHub',
      catGithubDesc: '浏览仓库、议题与合并请求。需要 GitHub Personal Access Token（repo 或 public_repo 权限），存进凭据 GITHUB_PERSONAL_ACCESS_TOKEN。',
    }

    const EN = {
      tabLabel: 'MCP',
      panel: 'MCP console',
      pageIntro: 'Manage the MCP servers of this Host: read their live status, then add, enable, disable, restart, probe, and remove them.',
      searchPlaceholder: 'Search MCP',
      addServer: 'Add server',
      refresh: 'Refresh',
      summary: '{total} servers, {online} connected',
      configuredTitle: 'Configured',
      configuredHint: 'Managed by MCP manager (dsh-mcp-manager); changes apply immediately.',
      catalogTitle: 'Server directory',
      catalogHint: 'Common MCP servers that fill the form for you; the command, arguments, or address stay editable.',
      loading: 'Reading the MCP configuration…',
      unavailable: 'This Host does not mount the MCP manager, so servers cannot be managed here. Check that the mcp-manager row is enabled.',
      unavailableShort: 'MCP configuration unavailable',
      readFailed: 'Could not read the configuration: {message}',
      retry: 'Retry',
      emptyConfigured: 'No MCP server yet. Pick one from the directory below, or add your own.',
      noMatch: 'No server matches the search.',
      statusConnected: 'Connected · {tools} tools',
      statusConnecting: 'Connecting',
      statusReconnecting: 'Reconnecting · attempt {attempt}/{max}',
      statusWaiting: 'Waiting for credentials',
      statusDisabled: 'Disabled',
      statusStopped: 'Gave up retrying',
      statusFailed: 'Connection failed',
      statusClosed: 'Closed',
      statusCleanup: 'Cleanup incomplete',
      statusIdle: 'Not running',
      statusRegistered: 'Registered by a plugin',
      statusDetail: '{message}',
      transportLocal: 'Local',
      transportRemote: 'Remote',
      actionRestart: 'Restart',
      actionProbe: 'Test',
      actionRemove: 'Remove',
      actionRemoveConfirm: 'Confirm removal',
      actionEdit: 'Edit',
      probeRunning: 'Testing…',
      probeOk: 'Probe passed: {tools} tools · {ms} ms',
      probeFail: 'Probe failed ({stage}): {message}',
      probeStageConnect: 'connect',
      probeStageList: 'list tools',
      added: 'Added {name}',
      removed: 'Removed {name}',
      enabledNotice: 'Enabled {name}',
      disabledNotice: 'Disabled {name}',
      restarted: 'Restarted {name}',
      saved: 'Saved {name}',
      writeFailed: 'Write failed: {message}',
      actionFailed: 'Action failed: {message}',
      registeredHint: 'A plugin registered this server; only restart and probe are available here.',
      readOnlyNotice: 'This configuration is read-only (writable=false), so servers can only be viewed, restarted, and probed.',
      streamFailed: 'The status stream ended, so the states below may be stale.',
      streamRetry: 'Subscribe again',
      statusRetained: 'Retained after removal',
      statusNoReconnect: 'Disconnected, reconnect off',
      statusUnclosed: 'Previous generation still open',
      probeFailRequest: 'The probe request failed: {message}',
      noteRestartDisabled: 'This server is disabled; enable it before restarting.',
      missingCredential: 'Missing credential: {names}',
      fillCredential: 'Fill in credential',
      credTitle: 'Fill in the credential {name}',
      credValue: 'Credential value',
      credValueHint: 'Paste the token and save; it is written to the credential store and never shown back here.',
      credValueRequired: 'A credential value is required.',
      credSaved: 'Credential saved: {name}',
      credSaveFailed: 'Could not save the credential: {message}',
      credConfigured: 'Configured',
      credRestarting: 'Restarted {name} with the new credential',
      discardHint: 'Press Escape again to discard the unsaved changes.',
      formAddTitle: 'Add an MCP server',
      formEditTitle: 'Edit {name}',
      fieldName: 'Name',
      nameHint: 'Letters, digits, underscores, or hyphens, 1–32 characters; it prefixes tool names as mcp__<name>__.',
      fieldTransport: 'Transport',
      transportStdio: 'Local command',
      transportHttp: 'Remote address',
      fieldCommand: 'Command',
      fieldArgs: 'Arguments',
      argsHint: 'One argument per line.',
      fieldCwd: 'Working directory (optional)',
      fieldUrl: 'Address',
      fieldHeaders: 'Headers (optional)',
      fieldEnv: 'Environment (optional)',
      pairsHint: 'One NAME=VALUE per line; a value may reference a credential as ${credential:name}.',
      fieldEnabled: 'Enabled',
      save: 'Save',
      saving: 'Saving…',
      cancel: 'Cancel',
      nameInvalid: 'The name may contain only letters, digits, underscores, and hyphens, and is 1–32 characters long.',
      nameTaken: 'A server with that name already exists.',
      commandRequired: 'A command is required.',
      urlRequired: 'An address starting with http:// or https:// is required.',
      pairsInvalid: 'Line {line} of “{name}” is not NAME=VALUE.',
      catalogAdded: 'Added',
      catFilesystemTitle: 'Filesystem',
      catFilesystemDesc: 'Browse, read, write, and search files inside one directory. Change the last argument to the directory to expose.',
      catMemoryTitle: 'Knowledge graph memory',
      catMemoryDesc: 'Keep entities, relations, and observations across sessions in a local knowledge graph.',
      catFetchTitle: 'Web fetch',
      catFetchDesc: 'Fetch a page and turn it into Markdown for the model. Needs uv / uvx on this machine.',
      catSequentialTitle: 'Sequential thinking',
      catSequentialDesc: 'Break a hard reasoning task into reviewable steps instead of jumping to a conclusion.',
      catGithubTitle: 'GitHub',
      catGithubDesc: 'Browse repositories, issues, and pull requests. Needs a GitHub personal access token (repo or public_repo scope) stored as the credential GITHUB_PERSONAL_ACCESS_TOKEN.',
    }

    // ── catalog ─────────────────────────────────────────────────────────────

    const CATALOG = [
      {
        id: 'filesystem',
        glyph: 'folder',
        color: '#3f7df4',
        titleKey: 'catFilesystemTitle',
        descKey: 'catFilesystemDesc',
        entry: {
          transport: 'stdio',
          command: 'npx',
          args: ['-y', '@modelcontextprotocol/server-filesystem', '.'],
        },
      },
      {
        id: 'memory',
        glyph: 'graph',
        color: '#7c3aed',
        titleKey: 'catMemoryTitle',
        descKey: 'catMemoryDesc',
        entry: { transport: 'stdio', command: 'npx', args: ['-y', '@modelcontextprotocol/server-memory'] },
      },
      {
        id: 'fetch',
        glyph: 'globe',
        color: '#0f9d58',
        titleKey: 'catFetchTitle',
        descKey: 'catFetchDesc',
        entry: { transport: 'stdio', command: 'uvx', args: ['mcp-server-fetch'] },
      },
      {
        id: 'sequential-thinking',
        glyph: 'steps',
        color: '#f5a524',
        titleKey: 'catSequentialTitle',
        descKey: 'catSequentialDesc',
        entry: {
          transport: 'stdio',
          command: 'npx',
          args: ['-y', '@modelcontextprotocol/server-sequential-thinking'],
        },
      },
      {
        id: 'github',
        glyph: 'branch',
        color: '#e5484d',
        titleKey: 'catGithubTitle',
        descKey: 'catGithubDesc',
        entry: {
          transport: 'stdio',
          command: 'npx',
          args: ['-y', '@modelcontextprotocol/server-github'],
          // This server reads GITHUB_PERSONAL_ACCESS_TOKEN, not GITHUB_TOKEN.
          env: { GITHUB_PERSONAL_ACCESS_TOKEN: '${credential:GITHUB_PERSONAL_ACCESS_TOKEN}' },
        },
      },
    ]

    // ── styles ──────────────────────────────────────────────────────────────

    const CSS = `
/* ── the sidebar panel frame, matching the host's first-level pages ───────── */
.mc-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
}
.mc-pageScroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
  --dsh-scrollbar-width: 9px;
  --dsh-scrollbar-thumb-border: 2px;
}
.mc-pageContent {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 48px) 48px;
}
@media (max-width: 767px) {
  .mc-pageContent { padding-inline: 20px; }
}
.mc-pageHeading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 28px;
  margin-bottom: 8px;
}
[data-platform='darwin'] .mc-pageHeading {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.mc-pageTitle {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
}
.mc-pageIntro {
  margin: 0 0 20px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  line-height: 20px;
}
.mc-stack { display: flex; flex-direction: column; gap: 20px; }

.mc-root { display: flex; flex-direction: column; gap: 20px; }
.mc-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mc-search { position: relative; display: flex; flex: 1; align-items: center; min-width: 160px; }
.mc-search > svg { position: absolute; left: 9px; color: var(--dsw-alias-label-tertiary); pointer-events: none; }
.mc-input,
.mc-textarea,
.mc-search input {
  box-sizing: border-box;
  width: 100%;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.mc-search input { height: 32px; padding: 0 10px 0 30px; }
.mc-input { height: 32px; padding: 0 10px; }
.mc-textarea { min-height: 64px; padding: 6px 10px; resize: vertical; font-size: 12px; line-height: 18px; }
.mc-input:focus-visible,
.mc-textarea:focus-visible,
.mc-search input:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.mc-input::placeholder,
.mc-search input::placeholder { color: var(--dsw-alias-label-tertiary); }

.mc-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 32px;
  padding: 0 12px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
.mc-btn:hover:not([disabled]) { background: var(--dsw-alias-interactive-bg-hover); }
.mc-btn:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.mc-btn[disabled] { opacity: 0.5; cursor: default; }
.mc-btn-primary { background: var(--dsw-static-neutral-bluish-1000, #0f1115); color: var(--dsw-static-neutral-bluish-00, #fff); }
.mc-btn-primary:hover:not([disabled]) { background: var(--dsw-static-neutral-bluish-800, #353638); }
/* On the dark surface the near-black fill would vanish into the page, so the
   same black button uses the nearest elevation that still reads as black. */
body[data-ds-dark-theme] .mc-btn-primary { background: var(--dsw-static-neutral-bluish-850, #2c2c2e); }
body[data-ds-dark-theme] .mc-btn-primary:hover:not([disabled]) { background: var(--dsw-static-neutral-bluish-750, #43454a); }
.mc-btn-outline { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); }
.mc-btn-danger { color: var(--dsw-alias-state-error-primary); }
.mc-btn-danger[data-armed='true'] {
  background: var(--dsw-static-red-400-a12, rgba(242, 90, 90, 0.12));
  color: var(--dsw-alias-state-error-primary);
}
.mc-btn-sm { height: 28px; padding: 0 10px; font-size: 12.5px; }
.mc-btn-icon { width: 32px; height: 32px; padding: 0; border-radius: 50%; }
.mc-btn-icon.mc-btn-sm { width: 28px; height: 28px; }

.mc-section { display: flex; flex-direction: column; gap: 8px; }
.mc-sectionHead { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
.mc-sectionTitle { margin: 0; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.mc-sectionCount {
  min-width: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}
.mc-sectionHint { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }

.mc-list { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
.mc-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 -8px;
  padding: 8px;
  border-radius: var(--dsw-radius-xl, 16px);
}
@media (hover: hover) {
  .mc-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.mc-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-bg-layer-1);
}
.mc-main { display: flex; flex: 1; flex-direction: column; gap: 4px; min-width: 0; }
.mc-titleRow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
.mc-title {
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mc-key {
  padding: 0 5px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-tertiary);
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 11px;
  line-height: 18px;
}
.mc-tag {
  padding: 0 5px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}
.mc-desc {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  line-height: 18px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.mc-meta {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.mc-meta code {
  padding: 1px 4px;
  border-radius: 3px;
  background: var(--dsw-alias-bg-module-platform);
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 11.5px;
}
.mc-end { display: flex; flex: none; align-items: center; gap: 8px; }
.mc-status { display: inline-flex; flex: none; align-items: center; gap: 5px; }
.mc-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.mc-status[data-tone='ok'] { color: var(--dsw-alias-state-success-primary); }
.mc-status[data-tone='warn'] { color: var(--dsw-alias-state-warn-primary); }
.mc-status[data-tone='error'] { color: var(--dsw-alias-state-error-primary); }
.mc-status[data-tone='idle'] { color: var(--dsw-alias-label-tertiary); }
.mc-status[data-tone='busy'] { color: var(--dsw-alias-state-business-primary); }
.mc-statusText { font-size: 12px; line-height: 18px; white-space: nowrap; }

.mc-switch {
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--dsw-alias-border-l3);
  cursor: pointer;
  transition: background 120ms ease;
}
.mc-switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--dsw-alias-switch-thumb, #fff);
  transition: transform 120ms ease;
}
.mc-switch[aria-checked='true'] { background: var(--dsw-alias-brand-primary); }
.mc-switch[aria-checked='true']::after { transform: translateX(16px); }
.mc-switch:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.mc-switch[disabled] { opacity: 0.5; cursor: default; }

/* ── the add/edit dialog: titled sheet over a dimmed backdrop ─────────────── */
.mc-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--dsw-alias-bg-mask-2, rgba(15, 17, 21, 0.4));
}
.mc-dialog {
  display: flex;
  flex-direction: column;
  width: min(600px, 100%);
  max-height: min(82vh, 760px);
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-xl, 16px);
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.16);
}
.mc-dialogHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 20px 4px;
}
.mc-dialogTitle { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; }
.mc-dialogBody {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  overflow: auto;
  padding: 12px 20px 16px;
}
.mc-dialogFoot {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.mc-dialogActions { display: flex; flex: none; align-items: center; gap: 8px; margin-left: auto; }
.mc-dialogFoot .mc-formError { flex: 1; min-width: 0; }
.mc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.mc-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.mc-fieldWide { grid-column: 1 / -1; }
.mc-label { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.mc-hint { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 16px; }
.mc-segmented { display: inline-flex; gap: 2px; padding: 2px; border-radius: var(--dsw-radius-md, 8px); background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-module-platform)); }
.mc-segment {
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.mc-segment[aria-pressed='true'] { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
.mc-segment:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.mc-formError { margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; }
.mc-switchRow { display: flex; align-items: center; gap: 8px; }
.mc-switchRow span { color: var(--dsw-alias-label-secondary); font-size: 13px; }

.mc-dialogNarrow { width: min(440px, 100%); }
.mc-credWarn {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--dsw-alias-state-warn-primary);
  font-size: 12px;
  line-height: 18px;
}
.mc-credWarn span { flex: 1; min-width: 0; }
.mc-notice {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 0;
  font-size: 12px;
  line-height: 18px;
}
.mc-notice[data-tone='ok'] { color: var(--dsw-alias-state-success-primary); }
.mc-notice[data-tone='warn'] { color: var(--dsw-alias-state-warn-primary); }
.mc-notice[data-tone='idle'] { color: var(--dsw-alias-label-tertiary); }
.mc-notice[data-tone='error'] { color: var(--dsw-alias-state-error-primary); }
.mc-empty {
  margin: 0;
  padding: 28px 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  line-height: 20px;
  text-align: center;
}
.mc-catalog .mc-row { align-items: flex-start; }
`

    // ── helpers ─────────────────────────────────────────────────────────────

    /** A dot-and-label status chip tone per manager state. */
    const STATUS_TONE = {
      connected: 'ok',
      connecting: 'busy',
      reconnecting: 'busy',
      'waiting-credentials': 'warn',
      disabled: 'idle',
      closed: 'idle',
    }

    /**
     * Describe one manager status for display.
     * @param status - the status the manager published, if any.
     * @param entry - the configured entry, whose `enabled` decides the idle wording.
     * @returns a tone and the localized text.
     */
    function describeStatus(status, entry, t) {
      if (status === undefined || status === null) {
        return { tone: 'idle', text: entry && entry.enabled === false ? t('statusDisabled') : t('statusIdle') }
      }
      switch (status.state) {
        case 'connected':
          return { tone: 'ok', text: t('statusConnected', { tools: status.toolCount }) }
        case 'connecting':
          return { tone: 'busy', text: t('statusConnecting') }
        case 'reconnecting':
          return {
            tone: 'busy',
            text: t('statusReconnecting', { attempt: status.attempt, max: status.maxAttempts }),
            detail: status.lastError,
          }
        case 'waiting-credentials':
          return { tone: 'warn', text: t('statusWaiting'), detail: status.lastError }
        case 'disabled':
          return { tone: 'idle', text: t('statusDisabled') }
        case 'closed':
          return { tone: 'idle', text: t('statusClosed') }
        case 'failed':
          if (status.reason === 'gave-up') return { tone: 'error', text: t('statusStopped'), detail: status.lastError }
          if (status.reason === 'cleanup') return { tone: 'error', text: t('statusCleanup'), detail: status.result && status.result.cleanupError }
          if (status.reason === 'load') return { tone: 'error', text: t('statusFailed'), detail: status.lastError }
          if (status.reason === 'reconnect-disabled') return { tone: 'error', text: t('statusNoReconnect'), detail: status.lastError }
          if (status.reason === 'unclosed-generation') return { tone: 'error', text: t('statusUnclosed'), detail: status.lastError }
          return { tone: 'error', text: t('statusFailed'), detail: status.lastError }
        default:
          return { tone: 'idle', text: String(status.state) }
      }
    }

    /**
     * The configured entries of the manager namespace, or undefined when this
     * view is not a server map. Only the manager's own namespace may omit the
     * `servers` key (its schema default supplies it); any other namespace must
     * actually carry one, so an unrelated plugin's config is never written.
     */
    function entriesOf(namespaceView) {
      if (!namespaceView || typeof namespaceView.value !== 'object' || namespaceView.value === null) return undefined
      const servers = namespaceView.value.servers
      if (servers === undefined || servers === null) return namespaceView.ns === MCP_NS ? {} : undefined
      return typeof servers === 'object' && !Array.isArray(servers) ? servers : undefined
    }

    /** The manager namespace, preferring the shipped entry id. */
    function pickNamespace(view) {
      if (!view || !Array.isArray(view.namespaces)) return undefined
      const exact = view.namespaces.find(row => row && row.ns === MCP_NS)
      if (exact !== undefined) return entriesOf(exact) === undefined ? undefined : exact
      return view.namespaces.find((row) => {
        if (!row || typeof row.value !== 'object' || row.value === null) return false
        const servers = row.value.servers
        return typeof servers === 'object' && servers !== null && !Array.isArray(servers)
      })
    }

    /** Turn one `NAME=VALUE` block into an object, or a failure naming the offending line. */
    function parsePairs(text, label) {
      const result = {}
      const lines = String(text || '').split(/\r?\n/)
      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index].trim()
        if (line === '') continue
        const split = line.indexOf('=')
        if (split <= 0) return { error: { key: 'pairsInvalid', params: { name: label, line: index + 1 } } }
        result[line.slice(0, split).trim()] = line.slice(split + 1).trim()
      }
      return { value: result }
    }

    /** A one-line rendering of an entry's command or address. */
    function entryLine(entry) {
      if (!entry) return ''
      if (entry.transport === 'streamable-http') return entry.url || ''
      const args = Array.isArray(entry.args) ? entry.args : []
      return [entry.command || '', ...args].join(' ').trim()
    }

    /**
     * Every `${credential:NAME}` reference one entry carries, in field order.
     * The console uses it to ask the credential store which of them are still
     * missing, so a server waiting for a credential can be fixed in place.
     * @param entry - one server entry from the manager's configuration.
     * @returns the distinct reference names, in the order they appear.
     */
    function credentialRefsOf(entry) {
      const found = []
      const scan = (value) => {
        if (typeof value !== 'string') return
        for (const match of value.matchAll(/\$\{credential:([A-Za-z0-9_.-]+)\}/g)) {
          if (!found.includes(match[1])) found.push(match[1])
        }
      }
      if (!entry) return found
      scan(entry.command)
      scan(entry.url)
      scan(entry.cwd)
      if (Array.isArray(entry.args)) entry.args.forEach(scan)
      for (const map of [entry.env, entry.headers]) {
        if (map !== null && typeof map === 'object') Object.values(map).forEach(scan)
      }
      return found
    }

    /** The message of anything thrown or answered as a failure. */
    function messageOf(error) {
      if (error && typeof error.message === 'string' && error.message !== '') return error.message
      return String(error)
    }

    /**
     * Render a stored error at render time, so a locale switch translates it.
     * A key with params is translated; a raw Host diagnostic stays verbatim.
     * @param error - the stored error, or null.
     * @param t - the translate seat.
     * @returns the display text.
     */
    function formatError(error, t) {
      if (error === null || error === undefined) return ''
      if (typeof error === 'string') return error
      if (typeof error.raw === 'string') return error.raw
      return t(error.key, error.params)
    }

    // ── artwork ─────────────────────────────────────────────────────────────

    /** A 22px line glyph inside the bordered 44px frame. */
    function Glyph({ kind, color }) {
      const common = {
        viewBox: '0 0 24 24',
        width: 22,
        height: 22,
        fill: 'none',
        stroke: color || 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }
      switch (kind) {
        case 'folder':
          return h('svg', common, h('path', { d: 'M3 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8.5A1.5 1.5 0 0 1 20.5 9.5v7a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 16.5z' }))
        case 'graph':
          return h(
            'svg',
            common,
            h('circle', { cx: 6.5, cy: 17, r: 2.4 }),
            h('circle', { cx: 17.5, cy: 17, r: 2.4 }),
            h('circle', { cx: 12, cy: 6.5, r: 2.4 }),
            h('path', { d: 'M8.2 15.1 10.8 8.9M15.8 15.1 13.2 8.9M9 17h5.9' }),
          )
        case 'globe':
          return h(
            'svg',
            common,
            h('circle', { cx: 12, cy: 12, r: 8.5 }),
            h('path', { d: 'M3.6 12h16.8M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5S14.4 18.1 12 20.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5z' }),
          )
        case 'steps':
          return h(
            'svg',
            common,
            h('path', { d: 'M4 6h9M4 12h13M4 18h7' }),
            h('path', { d: 'M17.5 15.5 20 18l-2.5 2.5' }),
          )
        case 'branch':
          return h(
            'svg',
            common,
            h('circle', { cx: 7, cy: 6, r: 2.2 }),
            h('circle', { cx: 7, cy: 18, r: 2.2 }),
            h('circle', { cx: 17, cy: 8, r: 2.2 }),
            h('path', { d: 'M7 8.2v7.6M9.2 6h5.6M17 10.2c0 3.2-3.1 4-5.6 5.2' }),
          )
        case 'server':
        default:
          return h(
            'svg',
            common,
            h('rect', { x: 3.5, y: 4.5, width: 17, height: 6, rx: 1.8 }),
            h('rect', { x: 3.5, y: 13.5, width: 17, height: 6, rx: 1.8 }),
            h('path', { d: 'M7 7.5h.01M7 16.5h.01' }),
          )
      }
    }

    /**
     * The sidebar entry's glyph: one hub joined to four servers, drawn in the
     * sidebar's own icon color at the size it asks for.
     * @param props - the sidebar's requested edge.
     * @returns the icon element.
     */
    function PanelGlyph({ size }) {
      const edge = typeof size === 'number' && size > 0 ? size : 20
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('circle', { cx: 12, cy: 12, r: 2.7 }),
        h('circle', { cx: 12, cy: 4, r: 1.8 }),
        h('circle', { cx: 12, cy: 20, r: 1.8 }),
        h('circle', { cx: 4, cy: 12, r: 1.8 }),
        h('circle', { cx: 20, cy: 12, r: 1.8 }),
        h('path', { d: 'M12 5.8v3.5M12 14.7v3.5M5.8 12h3.5M14.7 12h3.5' }),
      )
    }

    /** The shared search glyph. */
    function SearchIcon() {
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: 15,
          height: 15,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          'aria-hidden': true,
        },
        h('circle', { cx: 10.5, cy: 10.5, r: 6 }),
        h('path', { d: 'm15.2 15.2 4.3 4.3' }),
      )
    }

    /** A green check that marks a live server, as on the page's own cards. */
    function CheckIcon() {
      return h(
        'svg',
        {
          viewBox: '0 0 16 16',
          width: 13,
          height: 13,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          style: { color: 'var(--dsw-alias-state-success-primary)', flex: 'none' },
        },
        h('path', { d: 'm3.2 8.4 3.1 3.1 6.5-7' }),
      )
    }

    // ── form ────────────────────────────────────────────────────────────────

    /** A draft of one server entry, in the shape the form edits. */
    function draftFromEntry(name, entry) {
      const value = entry || {}
      return {
        mode: 'edit',
        originalName: name,
        name,
        transport: value.transport === 'streamable-http' ? 'streamable-http' : 'stdio',
        command: value.command || '',
        argsText: Array.isArray(value.args) ? value.args.join('\n') : '',
        cwd: value.cwd || '',
        url: value.url || '',
        headersText: value.headers ? Object.keys(value.headers).map(key => `${key}=${value.headers[key]}`).join('\n') : '',
        envText: value.env ? Object.keys(value.env).map(key => `${key}=${value.env[key]}`).join('\n') : '',
        enabled: value.enabled !== false,
        error: null,
        saving: false,
      }
    }

    /** An empty draft, optionally seeded from a directory preset. */
    function draftFromPreset(preset) {
      const entry = preset ? preset.entry : {}
      return {
        mode: 'add',
        originalName: null,
        name: preset ? preset.id : '',
        transport: entry.transport === 'streamable-http' ? 'streamable-http' : 'stdio',
        command: entry.command || 'npx',
        argsText: Array.isArray(entry.args) ? entry.args.join('\n') : '',
        cwd: entry.cwd || '',
        url: entry.url || '',
        headersText: entry.headers ? Object.keys(entry.headers).map(key => `${key}=${entry.headers[key]}`).join('\n') : '',
        envText: entry.env ? Object.keys(entry.env).map(key => `${key}=${entry.env[key]}`).join('\n') : '',
        enabled: true,
        error: null,
        saving: false,
      }
    }

    /** The editable fields of a draft, for the unsaved-change check. */
    function fingerprint(draft) {
      return JSON.stringify([
        draft.name, draft.transport, draft.command, draft.argsText, draft.cwd,
        draft.url, draft.headersText, draft.envText, draft.enabled,
      ])
    }

    /** Label, control, and optional hint of one form field. */
    function Field({ label, wide, hint, children }) {
      return h(
        'div',
        { className: wide ? 'mc-field mc-fieldWide' : 'mc-field' },
        h('span', { className: 'mc-label' }, label),
        children,
        hint ? h('p', { className: 'mc-hint' }, hint) : null,
      )
    }

    /**
     * The add/edit form as a modal dialog: a titled sheet over a dimmed
     * backdrop, a scrollable field body, and a footer with the inline error on
     * the left and the actions on the right.
     */
    function ServerForm({ draft, t, onChange, onSubmit, onCancel }) {
      const nameRef = useRef(null)
      const dialogRef = useRef(null)
      const initialRef = useRef(null)
      const openerRef = useRef(null)
      const [escArmed, setEscArmed] = useState(false)
      if (initialRef.current === null) initialRef.current = fingerprint(draft)
      useEffect(() => {
        openerRef.current = document.activeElement
        if (nameRef.current !== null) nameRef.current.focus()
        return () => {
          const opener = openerRef.current
          if (opener !== null && opener !== undefined && typeof opener.focus === 'function') opener.focus()
        }
      }, [])
      const set = (patch) => onChange({ ...draft, ...patch, error: null })
      const submit = (event) => {
        if (event) event.preventDefault()
        if (!draft.saving) onSubmit()
      }
      const requestClose = () => {
        // The first Escape or backdrop click on a changed draft only warns; the
        // second one discards it.
        if (fingerprint(draft) !== initialRef.current && !escArmed) {
          setEscArmed(true)
          return
        }
        onCancel()
      }
      const onKeyDown = (event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          requestClose()
          return
        }
        // Keep Tab inside the dialog: a modal that lets focus wander into the
        // page behind it is not reachable by keyboard alone.
        if (event.key !== 'Tab') return
        const dialog = dialogRef.current
        if (dialog === null) return
        const candidates = Array.from(dialog.querySelectorAll('button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])'))
          .filter(element => element.disabled !== true && element.offsetParent !== null)
        if (candidates.length === 0) return
        const first = candidates[0]
        const last = candidates[candidates.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
      const isStdio = draft.transport === 'stdio'
      return h(
        'div',
        {
          className: 'mc-overlay',
          // Only a click on the backdrop itself asks to close, and a changed
          // draft is never thrown away by one stray click.
          onMouseDown: (event) => { if (event.target === event.currentTarget) requestClose() },
        },
        h(
          'form',
          {
            className: 'mc-dialog',
            ref: dialogRef,
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'mcp-console-dialog-title',
            onSubmit: submit,
            onKeyDown,
          },
          h(
            'div',
            { className: 'mc-dialogHead' },
            h(
              'h2',
              { className: 'mc-dialogTitle', id: 'mcp-console-dialog-title' },
              draft.mode === 'edit' ? t('formEditTitle', { name: draft.originalName }) : t('formAddTitle'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'mc-btn mc-btn-sm mc-btn-icon mc-btn-outline',
                'aria-label': t('cancel'),
                title: t('cancel'),
                onClick: onCancel,
              },
              '✕',
            ),
          ),
          h(
            'div',
            { className: 'mc-dialogBody' },
            h(
              'div',
              { className: 'mc-grid' },
          h(
            Field,
            { label: t('fieldName'), hint: t('nameHint') },
            h('input', {
              ref: nameRef,
              className: 'mc-input',
              value: draft.name,
              spellCheck: false,
              autoComplete: 'off',
              'aria-label': t('fieldName'),
              onChange: (event) => set({ name: event.target.value }),
            }),
          ),
          h(
            Field,
            { label: t('fieldTransport') },
            h(
              'div',
              { className: 'mc-segmented', role: 'group', 'aria-label': t('fieldTransport') },
              h(
                'button',
                {
                  type: 'button',
                  className: 'mc-segment',
                  'aria-pressed': isStdio,
                  onClick: () => set({ transport: 'stdio' }),
                },
                t('transportStdio'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'mc-segment',
                  'aria-pressed': !isStdio,
                  onClick: () => set({ transport: 'streamable-http' }),
                },
                t('transportHttp'),
              ),
            ),
          ),
          isStdio
            ? h(
              Field,
              { label: t('fieldCommand') },
              h('input', {
                className: 'mc-input',
                value: draft.command,
                spellCheck: false,
                autoComplete: 'off',
                'aria-label': t('fieldCommand'),
                onChange: (event) => set({ command: event.target.value }),
              }),
            )
            : h(
              Field,
              { label: t('fieldUrl') },
              h('input', {
                className: 'mc-input',
                value: draft.url,
                spellCheck: false,
                autoComplete: 'off',
                placeholder: 'https://mcp.example.com/mcp',
                'aria-label': t('fieldUrl'),
                onChange: (event) => set({ url: event.target.value }),
              }),
            ),
          isStdio
            ? h(
              Field,
              { label: t('fieldArgs'), wide: true, hint: t('argsHint') },
              h('textarea', {
                className: 'mc-textarea',
                value: draft.argsText,
                spellCheck: false,
                rows: 3,
                'aria-label': t('fieldArgs'),
                onChange: (event) => set({ argsText: event.target.value }),
              }),
            )
            : h(
              Field,
              { label: t('fieldHeaders'), wide: true, hint: t('pairsHint') },
              h('textarea', {
                className: 'mc-textarea',
                value: draft.headersText,
                spellCheck: false,
                rows: 3,
                placeholder: 'Authorization=Bearer ${credential:MCP_TOKEN}',
                'aria-label': t('fieldHeaders'),
                onChange: (event) => set({ headersText: event.target.value }),
              }),
            ),
          isStdio
            ? h(
              Field,
              { label: t('fieldEnv'), wide: true, hint: t('pairsHint') },
              h('textarea', {
                className: 'mc-textarea',
                value: draft.envText,
                spellCheck: false,
                rows: 2,
                placeholder: 'GITHUB_PERSONAL_ACCESS_TOKEN=${credential:GITHUB_PERSONAL_ACCESS_TOKEN}',
                'aria-label': t('fieldEnv'),
                onChange: (event) => set({ envText: event.target.value }),
              }),
            )
            : null,
          isStdio
            ? h(
              Field,
              { label: t('fieldCwd'), wide: true },
              h('input', {
                className: 'mc-input',
                value: draft.cwd,
                spellCheck: false,
                autoComplete: 'off',
                'aria-label': t('fieldCwd'),
                onChange: (event) => set({ cwd: event.target.value }),
              }),
            )
            : null,
        ),
            h(
              'div',
              { className: 'mc-switchRow' },
              h('button', {
                type: 'button',
                className: 'mc-switch',
                role: 'switch',
                'aria-checked': draft.enabled,
                'aria-label': t('fieldEnabled'),
                onClick: () => set({ enabled: !draft.enabled }),
              }),
              h('span', null, t('fieldEnabled')),
            ),
          ),
          h(
            'div',
            { className: 'mc-dialogFoot' },
            draft.error !== null
              ? h('p', { className: 'mc-formError', role: 'alert' }, formatError(draft.error, t))
              : escArmed
                ? h('p', { className: 'mc-formError', role: 'status' }, t('discardHint'))
                : null,
            h(
              'div',
              { className: 'mc-dialogActions' },
              h('button', { type: 'button', className: 'mc-btn', onClick: onCancel }, t('cancel')),
              h(
                'button',
                { type: 'submit', className: 'mc-btn mc-btn-primary', disabled: draft.saving },
                draft.saving ? t('saving') : t('save'),
              ),
            ),
          ),
        ),
      )
    }

    /**
     * The missing-credential dialog: one masked field over the same sheet the
     * edit form uses, so a server parked in `waiting-credentials` can be fixed
     * without leaving the plugin or hand-editing a file.
     */
    function CredentialForm({ draft, t, onChange, onSubmit, onCancel }) {
      const inputRef = useRef(null)
      const dialogRef = useRef(null)
      const openerRef = useRef(null)
      useEffect(() => {
        openerRef.current = document.activeElement
        if (inputRef.current !== null) inputRef.current.focus()
        return () => {
          const opener = openerRef.current
          if (opener !== null && opener !== undefined && typeof opener.focus === 'function') opener.focus()
        }
      }, [])
      const submit = (event) => {
        if (event) event.preventDefault()
        if (!draft.saving) onSubmit()
      }
      const onKeyDown = (event) => {
        if (event.key !== 'Escape') return
        event.stopPropagation()
        onCancel()
      }
      return h(
        'div',
        {
          className: 'mc-overlay',
          onMouseDown: (event) => { if (event.target === event.currentTarget) onCancel() },
        },
        h(
          'form',
          {
            className: 'mc-dialog mc-dialogNarrow',
            ref: dialogRef,
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'mcp-console-credential-title',
            onSubmit: submit,
            onKeyDown,
          },
          h(
            'div',
            { className: 'mc-dialogHead' },
            h('h2', { className: 'mc-dialogTitle', id: 'mcp-console-credential-title' }, t('credTitle', { name: draft.ref })),
            h('button', {
              type: 'button',
              className: 'mc-btn mc-btn-sm mc-btn-icon mc-btn-outline',
              'aria-label': t('cancel'),
              title: t('cancel'),
              onClick: onCancel,
            }, '✕'),
          ),
          h(
            'div',
            { className: 'mc-dialogBody' },
            h(
              'div',
              { className: 'mc-field' },
              h('label', { className: 'mc-label', htmlFor: 'mcp-console-credential-value' }, t('credValue')),
              h('input', {
                id: 'mcp-console-credential-value',
                ref: inputRef,
                type: 'password',
                className: 'mc-input',
                value: draft.value,
                spellCheck: false,
                autoComplete: 'off',
                onChange: (event) => onChange({ ...draft, value: event.target.value, error: null }),
              }),
              h('p', { className: 'mc-hint' }, t('credValueHint')),
            ),
          ),
          h(
            'div',
            { className: 'mc-dialogFoot' },
            draft.error !== null
              ? h('p', { className: 'mc-formError', role: 'alert' }, formatError(draft.error, t))
              : null,
            h(
              'div',
              { className: 'mc-dialogActions' },
              h('button', { type: 'button', className: 'mc-btn', onClick: onCancel }, t('cancel')),
              h(
                'button',
                { type: 'submit', className: 'mc-btn mc-btn-primary', disabled: draft.saving },
                draft.saving ? t('saving') : t('save'),
              ),
            ),
          ),
        ),
      )
    }

    // ── tab ─────────────────────────────────────────────────────────────────

    /** The MCP management tab. */
    function McpConsole(props) {
      const api = props.api
      const t = typeof props.t === 'function' ? props.t : props.fallbackT
      const page = props.variant === 'page'
      // Callbacks and effects run outside the render, and the injected seat may
      // hand a new function on every render; the ref keeps those dependencies
      // stable so a describe read cannot loop.
      const tRef = useRef(t)
      tRef.current = t

      const [describe, setDescribe] = useState({ status: 'loading', error: null, view: null })
      const [servers, setServers] = useState(null)
      const [streamError, setStreamError] = useState(null)
      const [watchAttempt, setWatchAttempt] = useState(0)
      const [notice, setNotice] = useState(null)
      const [probes, setProbes] = useState({})
      const [busy, setBusy] = useState({})
      const [armed, setArmed] = useState(null)
      const [credentials, setCredentials] = useState({})
      const [credentialDraft, setCredentialDraft] = useState(null)
      const [credentialEpoch, setCredentialEpoch] = useState(0)
      const [refreshing, setRefreshing] = useState(false)
      const [query, setQuery] = useState('')
      const [draft, setDraft] = useState(null)

      // An armed removal disarms itself, so a button left in the confirm state
      // cannot delete an entry much later by a stray second click.
      useEffect(() => {
        if (armed === null) return undefined
        const timer = setTimeout(() => setArmed(null), 6000)
        return () => clearTimeout(timer)
      }, [armed])

      // Pending probes are aborted when the tab goes away; nothing is left
      // running against the Host with nobody waiting for it.
      const probeControllers = useRef(new Set())
      useEffect(() => () => {
        for (const controller of probeControllers.current) controller.abort()
        probeControllers.current.clear()
      }, [])

      const loadConfig = useCallback(async () => {
        try {
          const answer = await api.describe()
          if (!answer || answer.ok !== true) {
            setDescribe({
              status: 'ready',
              error: answer && answer.error ? answer.error.message : tRef.current('unavailableShort'),
              view: null,
            })
            return
          }
          setDescribe({ status: 'ready', error: null, view: answer.value })
        } catch (error) {
          setDescribe({ status: 'ready', error: messageOf(error), view: null })
        }
      }, [api])

      useEffect(() => {
        void loadConfig()
      }, [loadConfig])

      useEffect(() => {
        let active = true
        const controller = new AbortController()
        let handle = null
        try {
          handle = api.watch(controller.signal)
        } catch (error) {
          setServers([])
          setStreamError({ raw: messageOf(error) })
          return () => {}
        }
        void (async () => {
          let ended = false
          try {
            for await (const list of handle) {
              if (!active) return
              setServers(Array.isArray(list) ? list : [])
              setStreamError(null)
            }
            ended = true
          } catch (error) {
            if (active) setStreamError({ raw: messageOf(error) })
            return
          }
          // A closed stream is a failure here: the list no longer follows the
          // Host, so say so and offer a resubscription instead of freezing.
          if (active && ended) setStreamError({ key: 'streamFailed' })
        })()
        return () => {
          active = false
          controller.abort()
          try {
            handle.dispose()
          } catch (_ignored) {
            // The stream already ended.
          }
        }
      }, [api, watchAttempt])

      const namespaceView = useMemo(() => pickNamespace(describe.view), [describe.view])
      const entries = useMemo(() => entriesOf(namespaceView), [namespaceView])
      const writable = describe.view !== null && describe.view.writable === true

      // Every credential reference the configured entries carry, so the console
      // can tell which of them have no stored value yet.
      const credentialRefs = useMemo(() => {
        const names = []
        for (const name of Object.keys(entries || {})) {
          for (const ref of credentialRefsOf(entries[name])) if (!names.includes(ref)) names.push(ref)
        }
        return names
      }, [entries])
      const credentialSignature = credentialRefs.join('|')

      const loadCredentials = useCallback(async () => {
        const refs = credentialSignature === '' ? [] : credentialSignature.split('|')
        if (refs.length === 0) {
          setCredentials({})
          return
        }
        try {
          const answer = await api.describeCredentials(refs)
          if (!answer || answer.ok !== true) return
          setCredentials(answer.value !== null && typeof answer.value === 'object' ? answer.value : {})
        } catch (_ignored) {
          // No credentials Remote in this profile: the row then reports only the
          // manager's own waiting-credentials state.
        }
      }, [api, credentialSignature])

      useEffect(() => {
        void loadCredentials()
      }, [loadCredentials, credentialEpoch])

      const rows = useMemo(() => {
        const statuses = new Map((servers || []).map(item => [item.name, item]))
        const configured = Object.keys(entries || {}).map((name) => {
          const entry = entries[name] || {}
          const live = statuses.get(name)
          return {
            name,
            entry,
            live: live === undefined ? undefined : live.status,
            configured: true,
            registered: false,
            retained: false,
            preset: CATALOG.find(item => item.id === name) || null,
          }
        })
        const registered = (servers || [])
          .filter(item => item.configured === false || !(entries && Object.prototype.hasOwnProperty.call(entries, item.name)))
          .map(item => ({
            name: item.name,
            entry: {},
            live: item.status,
            configured: item.configured !== false,
            registered: true,
            retained: item.configured === false,
            preset: CATALOG.find(candidate => candidate.id === item.name) || null,
          }))
        return [...configured, ...registered]
      }, [entries, servers])

      const connectedCount = rows.filter(row => row.live && row.live.state === 'connected').length
      const needle = query.trim().toLowerCase()

      const matches = useCallback((row) => {
        if (needle === '') return true
        const preset = row.preset
        const haystack = [
          row.name,
          preset ? tRef.current(preset.titleKey) : '',
          preset ? tRef.current(preset.descKey) : '',
          entryLine(row.entry),
        ].join(' ').toLowerCase()
        return haystack.includes(needle)
      }, [needle])

      const visibleRows = rows.filter(matches)
      const visibleCatalog = CATALOG.filter((preset) => {
        if (needle !== '' && [preset.id, t(preset.titleKey), t(preset.descKey)].join(' ').toLowerCase().includes(needle) === false) return false
        return true
      })
      const configuredNames = new Set(Object.keys(entries || {}))

      const announce = (tone, key, params) => setNotice({ tone, key, params, seq: Date.now() })

      const write = useCallback(async (ops, successKey, successParams) => {
        if (namespaceView === undefined) throw new Error(tRef.current('unavailableShort'))
        const send = async (revision) => {
          let answer
          try {
            answer = await api.mutate(namespaceView.ns, ops, revision)
          } catch (error) {
            return { ok: false, failure: messageOf(error), conflict: false }
          }
          if (!answer || answer.ok !== true) {
            const code = answer && answer.error && typeof answer.error.code === 'string' ? answer.error.code : ''
            return {
              ok: false,
              failure: answer && answer.error ? answer.error.message : messageOf('write rejected'),
              conflict: code.includes('conflict'),
            }
          }
          return { ok: true }
        }
        let result = await send(namespaceView.revision)
        // A concurrent edit moved the revision; read it once and apply the
        // same change to the fresh revision instead of stranding the user.
        if (result.ok !== true && result.conflict === true) {
          const answer = await api.describe()
          const fresh = answer && answer.ok === true ? pickNamespace(answer.value) : undefined
          if (fresh !== undefined && fresh.ns === namespaceView.ns) result = await send(fresh.revision)
        }
        if (result.ok !== true) throw new Error(result.failure)
        await loadConfig()
        if (successKey !== undefined) announce('ok', successKey, successParams)
      }, [api, namespaceView, loadConfig])

      const runToggle = async (row, next) => {
        setBusy(previous => ({ ...previous, [row.name]: 'toggle' }))
        setProbes(previous => ({ ...previous, [row.name]: undefined }))
        try {
          await write(
            [{ op: 'set', path: ['servers', row.name, 'enabled'], value: next }],
            next ? 'enabledNotice' : 'disabledNotice',
            { name: row.name },
          )
        } catch (error) {
          announce('error', 'actionFailed', { message: messageOf(error) })
        } finally {
          setBusy(previous => ({ ...previous, [row.name]: undefined }))
        }
      }

      const runRestart = async (row) => {
        setBusy(previous => ({ ...previous, [row.name]: 'restart' }))
        setProbes(previous => ({ ...previous, [row.name]: undefined }))
        try {
          const answer = await api.restart(row.name)
          if (!answer || answer.ok !== true) throw new Error(answer && answer.error ? answer.error.message : messageOf('restart rejected'))
          announce('ok', 'restarted', { name: row.name })
        } catch (error) {
          announce('error', 'actionFailed', { message: messageOf(error) })
        } finally {
          setBusy(previous => ({ ...previous, [row.name]: undefined }))
        }
      }

      const runProbe = async (row) => {
        setProbes(previous => ({ ...previous, [row.name]: { status: 'running', key: 'probeRunning' } }))
        const controller = new AbortController()
        probeControllers.current.add(controller)
        try {
          const answer = await api.probe(row.name, controller.signal)
          if (!answer || answer.ok !== true) {
            setProbes(previous => ({
              ...previous,
              [row.name]: {
                status: 'error',
                key: 'probeFailRequest',
                params: { message: answer && answer.error ? answer.error.message : '' },
              },
            }))
            return
          }
          const value = answer.value
          setProbes(previous => ({
            ...previous,
            [row.name]: value.ok === true
              ? {
                status: 'ok',
                key: 'probeOk',
                params: { tools: Array.isArray(value.toolNames) ? value.toolNames.length : 0, ms: Math.round(value.durationMs || 0) },
              }
              : {
                status: 'error',
                key: 'probeFail',
                params: {
                  stage: value.stage === 'list' ? tRef.current('probeStageList') : tRef.current('probeStageConnect'),
                  message: value.message || '',
                },
              },
          }))
        } catch (error) {
          setProbes(previous => ({ ...previous, [row.name]: { status: 'error', key: 'probeFailRequest', params: { message: messageOf(error) } } }))
        } finally {
          probeControllers.current.delete(controller)
        }
      }

      const runRemove = async (row) => {
        if (armed !== row.name) {
          setArmed(row.name)
          return
        }
        setArmed(null)
        setBusy(previous => ({ ...previous, [row.name]: 'remove' }))
        setProbes(previous => ({ ...previous, [row.name]: undefined }))
        try {
          await write([{ op: 'unset', path: ['servers', row.name] }], 'removed', { name: row.name })
        } catch (error) {
          announce('error', 'actionFailed', { message: messageOf(error) })
        } finally {
          setBusy(previous => ({ ...previous, [row.name]: undefined }))
        }
      }

      const openCredential = (ref) => setCredentialDraft({ ref, value: '', saving: false, error: null })

      const saveCredential = async () => {
        if (credentialDraft === null) return
        const value = credentialDraft.value.trim()
        if (value === '') {
          setCredentialDraft({ ...credentialDraft, error: { key: 'credValueRequired' } })
          return
        }
        const ref = credentialDraft.ref
        setCredentialDraft({ ...credentialDraft, saving: true, error: null })
        try {
          const answer = await api.setCredential(ref, value)
          if (!answer || answer.ok !== true) {
            throw new Error(answer && answer.error ? answer.error.message : messageOf('credential rejected'))
          }
          setCredentialDraft(null)
          setCredentialEpoch(epoch => epoch + 1)
          // A server parked in waiting-credentials retries on its own when the
          // manager sees the update; restarting the affected ones is immediate
          // and only touches entries that are not running anyway.
          const affected = rows.filter(row =>
            row.live !== undefined
            && (row.live.state === 'waiting-credentials' || row.live.state === 'failed')
            && credentialRefsOf(row.entry).includes(ref))
          if (affected.length === 0) {
            announce('ok', 'credSaved', { name: ref })
          } else {
            for (const row of affected) void api.restart(row.name).catch(() => {})
            announce('ok', 'credRestarting', { name: affected.map(row => row.name).join(', ') })
          }
        } catch (error) {
          setCredentialDraft({ ...credentialDraft, saving: false, error: { raw: messageOf(error) } })
        }
      }

      const submitDraft = async () => {
        if (draft === null) return
        const name = draft.name.trim()
        if (!NAME_PATTERN.test(name)) {
          setDraft({ ...draft, error: { key: 'nameInvalid' } })
          return
        }
        if (draft.mode === 'add' && configuredNames.has(name)) {
          setDraft({ ...draft, error: { key: 'nameTaken' } })
          return
        }
        if (draft.mode === 'edit' && name !== draft.originalName && configuredNames.has(name)) {
          setDraft({ ...draft, error: { key: 'nameTaken' } })
          return
        }
        // An edit keeps every field the form does not own (timeouts, reconnect
        // policy, and anything a later release adds) and drops only the fields
        // of the other transport, which the manager refuses to see together.
        const carried = draft.mode === 'edit' && draft.originalName !== null && entries !== undefined
          ? { ...(entries[draft.originalName] || {}) }
          : {}
        delete carried.command
        delete carried.args
        delete carried.cwd
        delete carried.env
        delete carried.url
        delete carried.headers
        let value
        if (draft.transport === 'stdio') {
          const command = draft.command.trim()
          if (command === '') {
            setDraft({ ...draft, error: { key: 'commandRequired' } })
            return
          }
          value = { ...carried, transport: 'stdio', command }
          const args = draft.argsText.split(/\r?\n/).map(line => line.trim()).filter(line => line !== '')
          if (args.length > 0) value.args = args
          const cwd = draft.cwd.trim()
          if (cwd !== '') value.cwd = cwd
          const environment = parsePairs(draft.envText, t('fieldEnv'))
          if (environment.error !== undefined) {
            setDraft({ ...draft, error: environment.error })
            return
          }
          if (Object.keys(environment.value).length > 0) value.env = environment.value
        } else {
          const url = draft.url.trim()
          if (!/^https?:\/\/\S+$/i.test(url)) {
            setDraft({ ...draft, error: { key: 'urlRequired' } })
            return
          }
          value = { ...carried, transport: 'streamable-http', url }
          const headers = parsePairs(draft.headersText, t('fieldHeaders'))
          if (headers.error !== undefined) {
            setDraft({ ...draft, error: headers.error })
            return
          }
          if (Object.keys(headers.value).length > 0) value.headers = headers.value
        }
        value.enabled = draft.enabled
        const ops = []
        if (draft.mode === 'edit' && draft.originalName !== null && draft.originalName !== name) {
          ops.push({ op: 'unset', path: ['servers', draft.originalName] })
        }
        ops.push({ op: 'set', path: ['servers', name], value })
        setDraft({ ...draft, saving: true, error: null })
        try {
          await write(ops, 'saved', { name })
          setDraft(null)
        } catch (error) {
          setDraft({ ...draft, saving: false, error: { raw: messageOf(error) } })
        }
      }

      // ── render ────────────────────────────────────────────────────────────

      const renderRow = (row) => {
        const status = describeStatus(row.live, row.entry, t)
        const busyHere = busy[row.name] !== undefined
        const preset = row.preset
        const title = preset ? t(preset.titleKey) : row.name
        const description = preset ? t(preset.descKey) : row.registered ? t('registeredHint') : entryLine(row.entry)
        const line = entryLine(row.entry)
        const probe = probes[row.name]
        const isConnected = row.live !== undefined && row.live.state === 'connected'
        const switchable = row.registered === false && writable && row.configured
        const editable = row.registered === false && writable && row.configured
        const restartable = row.entry.enabled !== false
        const refs = credentialRefsOf(row.entry)
        const waitingCredentials = row.live !== undefined && row.live.state === 'waiting-credentials'
        // A reference is missing when the store says it is unconfigured, or when
        // the manager itself is parked waiting for one we could not ask about.
        const missing = refs.filter((ref) => {
          const info = credentials[ref]
          if (info !== undefined) return info.configured !== true
          return waitingCredentials
        })
        const badge = row.retained
          ? t('statusRetained')
          : row.registered
            ? t('statusRegistered')
            : row.entry.transport === 'streamable-http' ? t('transportRemote') : t('transportLocal')
        return h(
          'li',
          { className: 'mc-row', key: row.name },
          h(
            'span',
            { className: 'mc-icon' },
            h(Glyph, { kind: preset ? preset.glyph : 'server', color: preset ? preset.color : 'var(--dsw-alias-label-secondary)' }),
          ),
          h(
            'div',
            { className: 'mc-main' },
            h(
              'div',
              { className: 'mc-titleRow' },
              h('span', { className: 'mc-title' }, title),
              isConnected ? h(CheckIcon) : null,
              title === row.name ? null : h('span', { className: 'mc-key' }, row.name),
              h('span', { className: 'mc-tag' }, badge),
            ),
            description !== '' && description !== line ? h('p', { className: 'mc-desc' }, description) : null,
            h(
              'p',
              { className: 'mc-meta' },
              h('span', { className: 'mc-status', 'data-tone': status.tone }, h('span', { className: 'mc-dot' }), h('span', { className: 'mc-statusText' }, status.text)),
              line === '' ? null : h('span', null, ' · ', h('code', null, line)),
            ),
            typeof status.detail === 'string' && status.detail !== ''
              ? h('p', { className: 'mc-meta' }, t('statusDetail', { message: status.detail }))
              : null,
            probe === undefined ? null : h(
              'p',
              { className: 'mc-notice', 'data-tone': probe.status === 'ok' ? 'ok' : probe.status === 'error' ? 'error' : 'idle', role: 'status' },
              probe.key !== undefined ? t(probe.key, probe.params) : '',
            ),
            missing.length === 0 ? null : h(
              'div',
              { className: 'mc-credWarn', role: 'status' },
              h('span', null, t('missingCredential', { names: missing.join(', ') })),
              h(
                'button',
                {
                  type: 'button',
                  className: 'mc-btn mc-btn-sm mc-btn-outline',
                  onClick: () => openCredential(missing[0]),
                },
                t('fillCredential'),
              ),
            ),
          ),
          h(
            'div',
            { className: 'mc-end' },
            switchable
              ? h('button', {
                type: 'button',
                className: 'mc-switch',
                role: 'switch',
                'aria-checked': row.entry.enabled !== false,
                'aria-label': row.name,
                disabled: busyHere,
                onClick: () => { void runToggle(row, row.entry.enabled === false) },
              })
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'mc-btn mc-btn-sm mc-btn-outline',
                disabled: busyHere || !restartable,
                title: restartable ? undefined : t('noteRestartDisabled'),
                onClick: () => { void runRestart(row) },
              },
              t('actionRestart'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'mc-btn mc-btn-sm mc-btn-outline',
                disabled: busyHere || (probe !== undefined && probe.status === 'running'),
                onClick: () => { void runProbe(row) },
              },
              t('actionProbe'),
            ),
            editable
              ? h(
                'button',
                { type: 'button', className: 'mc-btn mc-btn-sm mc-btn-icon mc-btn-outline', 'aria-label': t('actionEdit'), title: t('actionEdit'), disabled: busyHere, onClick: () => { setArmed(null); setDraft(draftFromEntry(row.name, row.entry)) } },
                '✎',
              )
              : null,
            editable
              ? h(
                'button',
                {
                  type: 'button',
                  className: 'mc-btn mc-btn-sm mc-btn-danger',
                  'data-armed': armed === row.name,
                  disabled: busyHere,
                  onClick: () => { void runRemove(row) },
                },
                armed === row.name ? t('actionRemoveConfirm') : t('actionRemove'),
              )
              : null,
          ),
        )
      }

      const renderCatalogRow = (preset) => {
        const added = configuredNames.has(preset.id)
        return h(
          'li',
          { className: 'mc-row', key: `catalog-${preset.id}` },
          h('span', { className: 'mc-icon' }, h(Glyph, { kind: preset.glyph, color: preset.color })),
          h(
            'div',
            { className: 'mc-main' },
            h(
              'div',
              { className: 'mc-titleRow' },
              h('span', { className: 'mc-title' }, t(preset.titleKey)),
              h('span', { className: 'mc-key' }, preset.id),
              h('span', { className: 'mc-tag' }, preset.entry.transport === 'streamable-http' ? t('transportRemote') : t('transportLocal')),
            ),
            h('p', { className: 'mc-desc' }, t(preset.descKey)),
            h('p', { className: 'mc-meta' }, h('code', null, entryLine(preset.entry))),
          ),
          h(
            'div',
            { className: 'mc-end' },
            added
              ? h('span', { className: 'mc-status', 'data-tone': 'ok' }, h(CheckIcon), h('span', { className: 'mc-statusText' }, t('catalogAdded')))
              : h(
                'button',
                {
                  type: 'button',
                  className: 'mc-btn mc-btn-sm mc-btn-outline mc-btn-icon',
                  'aria-label': `${t('addServer')}: ${t(preset.titleKey)}`,
                  title: t('addServer'),
                  disabled: !writable,
                  onClick: () => setDraft(draftFromPreset(preset)),
                },
                '＋',
              ),
          ),
        )
      }

      const unavailable = describe.status === 'ready' && (entries === undefined || namespaceView === undefined)
      const toolbar = h(
        'div',
        { className: 'mc-toolbar' },
        h(
          'label',
          { className: 'mc-search' },
          h(SearchIcon),
          h('input', {
            type: 'search',
            value: query,
            placeholder: t('searchPlaceholder'),
            'aria-label': t('searchPlaceholder'),
            onChange: (event) => setQuery(event.target.value),
          }),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'mc-btn mc-btn-outline',
            disabled: describe.status === 'loading' || refreshing,
            'aria-busy': refreshing,
            onClick: () => {
              setRefreshing(true)
              void loadConfig().finally(() => setRefreshing(false))
            },
          },
          t('refresh'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'mc-btn mc-btn-primary',
            disabled: !writable || entries === undefined,
            onClick: () => setDraft(draftFromPreset(null)),
          },
          `＋ ${t('addServer')}`,
        ),
      )

      let body
      if (describe.status === 'loading') {
        body = h('p', { className: 'mc-empty', role: 'status' }, t('loading'))
      } else if (describe.error !== null) {
        body = h(
          'div',
          null,
          h('p', { className: 'mc-notice', 'data-tone': 'error', role: 'alert' }, t('readFailed', { message: describe.error })),
          h('p', null, h('button', { type: 'button', className: 'mc-btn mc-btn-sm mc-btn-outline', onClick: () => { void loadConfig() } }, t('retry'))),
        )
      } else if (unavailable) {
        body = h('p', { className: 'mc-notice', 'data-tone': 'error', role: 'alert' }, t('unavailable'))
      } else {
        body = h(
          'div',
          { className: 'mc-root' },
          h(
            'div',
            { className: 'mc-section' },
            h(
              'div',
              { className: 'mc-sectionHead' },
              h('h2', { className: 'mc-sectionTitle' }, t('configuredTitle')),
              h('span', { className: 'mc-sectionCount' }, String(rows.length)),
              h('p', { className: 'mc-sectionHint' }, t('summary', { total: rows.length, online: connectedCount })),
            ),
            h('p', { className: 'mc-sectionHint' }, t('configuredHint')),
            writable ? null : h('p', { className: 'mc-notice', 'data-tone': 'warn', role: 'status' }, t('readOnlyNotice')),
            streamError === null
              ? null
              : h(
                'p',
                { className: 'mc-notice', 'data-tone': 'warn', role: 'status' },
                h('span', null, formatError(streamError, t), ' '),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'mc-btn mc-btn-sm mc-btn-outline',
                    onClick: () => {
                      setStreamError(null)
                      setWatchAttempt(attempt => attempt + 1)
                    },
                  },
                  t('streamRetry'),
                ),
              ),
            rows.length === 0
              ? h('p', { className: 'mc-empty', role: 'status' }, t('emptyConfigured'))
              : visibleRows.length === 0
                ? h('p', { className: 'mc-empty', role: 'status' }, t('noMatch'))
                : h('ul', { className: 'mc-list' }, visibleRows.map(renderRow)),
          ),
          h(
            'div',
            { className: 'mc-section' },
            h(
              'div',
              { className: 'mc-sectionHead' },
              h('h2', { className: 'mc-sectionTitle' }, t('catalogTitle')),
              h('span', { className: 'mc-sectionCount' }, String(CATALOG.length)),
            ),
            h('p', { className: 'mc-sectionHint' }, t('catalogHint')),
            visibleCatalog.length === 0
              ? h('p', { className: 'mc-empty', role: 'status' }, t('noMatch'))
              : h('ul', { className: 'mc-list mc-catalog' }, visibleCatalog.map(renderCatalogRow)),
          ),
        )
      }

      const content = h(
        'div',
        { className: page ? 'mc-stack' : 'mc-root' },
        h('style', { key: 'mcp-console-styles' }, CSS),
        toolbar,
        notice === null
          ? null
          : h(
            'p',
            { className: 'mc-notice', 'data-tone': notice.tone, role: 'status', key: `notice-${notice.seq}` },
            t(notice.key, notice.params),
          ),
        body,
      )

      // The dialog is a sibling of the page so it is never clipped by the content's
// scroll container. A new seed (another preset or another row) is a new form:
// the key remounts it so the focus, the Escape guard, and the values reset.
      const dialog = draft === null
        ? null
        : h(ServerForm, {
          key: `${draft.mode}:${draft.originalName === null ? 'new' : draft.originalName}`,
          draft,
          t,
          onChange: setDraft,
          onSubmit: () => { void submitDraft() },
          onCancel: () => setDraft(null),
        })

      // A missing credential is filled in the same place, from the same sheet.
      const credentialDialog = credentialDraft === null
        ? null
        : h(CredentialForm, {
          draft: credentialDraft,
          t,
          onChange: setCredentialDraft,
          onSubmit: () => { void saveCredential() },
          onCancel: () => setCredentialDraft(null),
        })

      // The same console serves two entry points: the Plugins page tab gets the
      // content in the page's own scroll container, while the sidebar panel owns
      // the whole central column and therefore draws the page frame itself.
      const rendered = page
        ? h(
          'div',
          { className: 'mc-page' },
          h(
            'div',
            { className: 'mc-pageScroll' },
            h(
              'div',
              { className: 'mc-pageContent' },
              h(
                'div',
                { className: 'mc-pageHeading' },
                h('h1', { className: 'mc-pageTitle' }, t('panel')),
              ),
              h('p', { className: 'mc-pageIntro' }, t('pageIntro')),
              content,
            ),
          ),
        )
        : content

      return dialog === null
        ? credentialDialog === null ? rendered : h(React.Fragment, null, rendered, credentialDialog)
        : credentialDialog === null
          ? h(React.Fragment, null, rendered, dialog)
          : h(React.Fragment, null, rendered, dialog, credentialDialog)
    }

    // ── plugin ──────────────────────────────────────────────────────────────

    /** The tab's operations, bound to this Client's Remotes once. */
    function createApi(ctx) {
      const mcpManager = () => {
        const service = ctx.remote.mcpManager
        if (service === undefined || service === null) throw new Error('mcpManager Remote is unavailable')
        return service
      }
      const settings = () => {
        const service = ctx.remote.settings
        if (service === undefined || service === null) throw new Error('settings Remote is unavailable')
        return service
      }
      const credentialService = () => {
        const service = ctx.remote.credentials
        if (service === undefined || service === null) throw new Error('credentials Remote is unavailable')
        return service
      }
      return {
        describe: () => settings().describe(),
        mutate: (ns, ops, expectedRevision) => settings().mutate(ns, ops, expectedRevision),
        describeCredentials: (refs) => credentialService().describe(refs),
        setCredential: (ref, value) => credentialService().set(ref, value),
        watch: (signal) => mcpManager().watch(signal),
        restart: (name) => mcpManager().restart(name),
        probe: (name, signal) => mcpManager().probe(name, signal),
      }
    }

    return {
      // The Remote sub-services must be declared here: Cordis refuses a property
      // access on `ctx.remote` for a namespace this plugin did not inject.
      inject: ['slots', 'locale', 'remote', 'remote.settings', 'remote.mcpManager', 'remote.credentials'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'mcp-console: dictionaries')
        const api = createApi(ctx)
        const fallbackT = ctx.locale.bind(NS)
        // Two entry points over one console: the sidebar entry opens the full
        // main-column page, and the Plugins page carries the same content as a
        // tab. Both read and write through the same Remotes.
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ api, fallbackT, variant: 'page' }),
        }, McpConsole))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          locale: NS,
          label: () => fallbackT('panel'),
        }, PanelGlyph))
        ctx.slots.inject('plugins.tab', () => ctx.slots.register({
          name: 'plugins.tab',
          id: TAB_ID,
          order: 20,
          label: () => fallbackT('tabLabel'),
          locale: NS,
          inject: () => ({ api, fallbackT }),
        }, McpConsole))
      },
    }
  },
})