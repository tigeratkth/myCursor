# MCP servers

This folder ships a **sanitized template** of the user-level MCP configuration.
The real `mcp.json` contains API keys and must never be committed.

## Restore on a new machine

1. Copy the template to its real location and rename it:

   **Windows (PowerShell):**
   ```powershell
   Copy-Item .\mcp\mcp.json.example "$env:USERPROFILE\.cursor\mcp.json"
   ```

   **macOS / Linux:**
   ```bash
   mkdir -p ~/.cursor && cp ./mcp/mcp.json.example ~/.cursor/mcp.json
   ```

2. Open `~/.cursor/mcp.json` and replace `REPLACE_WITH_YOUR_FIGMA_PERSONAL_ACCESS_TOKEN`
   with a fresh Figma personal access token from
   <https://www.figma.com/settings> → *Personal access tokens*.

3. Restart Cursor so it re-reads the MCP config.

## Adding more MCP servers

Edit `mcp.json.example` (with placeholder values only — never real keys),
commit the change, and update the template on the destination machine.

## Why two files?

- `mcp.json.example` — committed, safe, has placeholders.
- `mcp.json` — local, real, **gitignored** (see top-level `.gitignore`).
