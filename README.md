# myCursor — personal Cursor environment

This repo is a portable snapshot of my **generic** Cursor user-level configuration.
It acts as the **mid-handler** between machines / accounts: I push from the old
environment, clone + restore on the new one, and continue working with the same
skills, rules, slash commands, and editor settings.

> **Scope:** This repo intentionally contains only general-purpose skills and
> settings. Work-related plans, project-specific skills, and any company-internal
> content are deliberately excluded.

## What's inside

```
myCursor/
├── skills/        # General-purpose personal skills (~/.cursor/skills/)
├── rules/         # User-level rules (~/.cursor/rules/) — empty so far
├── commands/      # Personal slash commands (~/.cursor/commands/) — empty so far
├── app-settings/
│   └── settings.json   # Cursor app settings (%APPDATA%\Cursor\User\settings.json)
└── mcp/
    ├── mcp.json.example   # Sanitized MCP config (placeholders only)
    └── README.md          # How to fill in real API keys
```

Deliberately **not** included:

- Real `mcp.json` (contains API keys) — gitignored
- `plans/` — saved plan files are project/work-specific, kept locally only
- Work-specific skills (e.g. anything tied to particular products or clients)
- `extensions/`, `plugins/cache/`, `plugins/local/` — Cursor re-installs / re-fetches on demand
- `ai-tracking/` (local SQLite DB), `argv.json`, `blocklist`, `ide_state.json`, `unified_repo_list.json` — machine-local state
- `skills-cursor/` — Cursor-managed built-in skills, auto-installed on a fresh Cursor

---

## Restore on a new machine

Assumes you've installed Cursor and signed in once so it created `~/.cursor/`
and `%APPDATA%\Cursor\User\` (on Windows).

### Windows (PowerShell)

```powershell
# 1. Clone this repo somewhere outside the Cursor folders
git clone https://github.com/tigeratkth/myCursor.git
cd myCursor

# 2. Copy personal payload into ~/.cursor/
$dst = "$env:USERPROFILE\.cursor"
foreach ($d in 'skills','rules','commands') {
    if (Test-Path ".\$d") {
        New-Item -ItemType Directory -Force "$dst\$d" | Out-Null
        Copy-Item ".\$d\*" "$dst\$d\" -Recurse -Force
    }
}

# 3. Copy Cursor app settings
$appUser = "$env:APPDATA\Cursor\User"
New-Item -ItemType Directory -Force $appUser | Out-Null
Copy-Item ".\app-settings\settings.json" "$appUser\settings.json" -Force

# 4. Set up MCP — copy template, then paste your real API key
Copy-Item ".\mcp\mcp.json.example" "$dst\mcp.json" -Force
notepad "$dst\mcp.json"   # replace REPLACE_WITH_YOUR_FIGMA_PERSONAL_ACCESS_TOKEN

# 5. Restart Cursor
```

### macOS / Linux (bash)

```bash
git clone https://github.com/tigeratkth/myCursor.git
cd myCursor

dst="$HOME/.cursor"
for d in skills rules commands; do
  [ -d "./$d" ] && mkdir -p "$dst/$d" && cp -R "./$d/." "$dst/$d/"
done

# macOS Cursor app settings live here:
appUser="$HOME/Library/Application Support/Cursor/User"
mkdir -p "$appUser"
cp ./app-settings/settings.json "$appUser/settings.json"

cp ./mcp/mcp.json.example "$dst/mcp.json"
# edit "$dst/mcp.json" and replace the placeholder token

# Restart Cursor
```

---

## Sync changes back to this repo (on the source machine)

Whenever you create new skills / plans / rules / commands and want to back them up:

```powershell
$src = "$env:USERPROFILE\.cursor"
foreach ($d in 'skills','rules','commands') {
    if (Test-Path "$src\$d") {
        Remove-Item ".\$d\*" -Recurse -Force -ErrorAction SilentlyContinue
        Copy-Item "$src\$d\*" ".\$d\" -Recurse -Force
    }
}
Copy-Item "$env:APPDATA\Cursor\User\settings.json" ".\app-settings\settings.json" -Force

# Reminder: review skills for any new work-specific ones before committing.

git add -A
git commit -m "Sync Cursor environment"
git push
```

> **Never** commit a real `mcp.json` — it's blocked by `.gitignore`, but
> double-check `git status` if you've added new MCP servers.

---

## Security checklist before pushing

1. Run `git status` and inspect every staged file.
2. Search for API tokens: `figd_`, `sk-`, `ghp_`, `Bearer`, etc.
3. Confirm `mcp.json` is **not** staged (only `mcp.json.example` should be).
4. Confirm no internal company data is in plan files or skills.

---

## Inventory

- **22 general-purpose skills**: adapt, animate, audit, bolder, clarify, colorize, critique, delight, distill, harden, impeccable, layout, mermaid-to-image, optimize, overdrive, polish, premium-web-motion, quieter, shape, systematic-debugging, typeset, writing-tests
- **1 MCP server** (Figma) — template only
- **6 editor settings** in `app-settings/settings.json`
