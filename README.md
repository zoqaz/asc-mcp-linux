# asc-mcp-linux

[![CI](https://github.com/zoqaz/asc-mcp-linux/actions/workflows/ci.yml/badge.svg)](https://github.com/zoqaz/asc-mcp-linux/actions/workflows/ci.yml) [![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/) [![MCP](https://img.shields.io/badge/MCP-server-6e56cf)](https://modelcontextprotocol.io)

Linux-compatible MCP server for the [App Store Connect API](https://developer.apple.com/documentation/appstoreconnectapi). It speaks stdio, signs a Team API key locally (ES256 JWT), and exposes App Store Optimisation and release tools: app name and subtitle, version description and keywords, screenshots, reviews, analytics, TestFlight, and review submission.

[zelentsov-dev/asc-mcp](https://github.com/zelentsov-dev/asc-mcp) is the original Swift implementation. It runs on macOS only. This repository is a TypeScript port that runs on Linux and anywhere Node.js runs, so the same tools are available on a headless server. The private key stays in the process and is not written to logs or tool results.

## Requirements

- Node.js 18 or newer
- An App Store Connect API key (a `.p8` file, a Key ID, and an Issuer ID)

## Install

```bash
npm install
npm run build
```

`npm run build` compiles TypeScript into `dist/` and copies the tool catalog next to it. Start the server with:

```bash
node dist/index.js
```

After the build, `npx asc-mcp-linux` runs the same program.

## Create an App Store Connect API key

1. Open [App Store Connect → Users and Access → Integrations → App Store Connect API](https://appstoreconnect.apple.com/access/integrations/api).
2. Under **Team Keys**, generate a key. App Manager or Admin can edit metadata, screenshots, and submissions. Marketing is enough for many reads.
3. Download the `.p8` once and note the **Key ID**. The **Issuer ID** is shown at the top of the same page.
4. For sales and finance reports, copy the vendor number from Sales and Trends or Payments and Financial Reports.

Store the `.p8` outside the repository. See the security note below.

## Environment variables

Set the key id, the issuer id, and a path to the private key:

| Variable | Required | Purpose |
| --- | --- | --- |
| `ASC_KEY_ID` | yes | Team key id |
| `ASC_ISSUER_ID` | yes | Issuer UUID |
| `ASC_PRIVATE_KEY_PATH` | yes | Path to the `.p8` file |
| `ASC_VENDOR_NUMBER` | no | Vendor number used when a sales or finance tool omits `vendor_number` |
| `ASC_WORKERS` | no | Comma-separated domains to enable |

`ASC_PRIVATE_KEY` (PEM text) or `ASC_PRIVATE_KEY_BASE64` can be used instead of `ASC_PRIVATE_KEY_PATH`. If more than one is set, the path wins, then the PEM, then the base64 value.

`ASC_READ_ONLY=1` hides mutating tools, the same as the `--read-only` flag.

Tokens use audience `appstoreconnect-v1`, expire after 19 minutes, and are cached until 90 seconds before expiry.

## Doctor and read-only mode

`doctor` checks that the key parses as P-256, signs a JWT, and calls `GET /v1/apps?limit=1`. It exits non-zero when configuration or that live read fails. The same check is the `asc_doctor` tool.

```bash
node dist/index.js doctor
npm run doctor
```

`--read-only` keeps read tools and hides writes and deletes:

```bash
node dist/index.js --read-only
node dist/index.js --workers apps,versions,screenshots --read-only
```

Some clients cap how many tools they load. Narrow the catalog with `--workers` or `ASC_WORKERS`. `builds` also enables `build_beta` and `build_processing`. `auth` (`asc_doctor`, `asc_auth_status`) stays on.

`node dist/index.js tools` prints the enabled catalog.

## MCP client configuration

Use the built `dist/index.js` as a stdio server. Replace the placeholders with your own key id, issuer id, and key path. Do not commit those values.

### Claude Desktop

Add this to `claude_desktop_config.json` (on Linux, `~/.config/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "app-store-connect": {
      "command": "node",
      "args": ["/absolute/path/to/asc-mcp-linux/dist/index.js"],
      "env": {
        "ASC_KEY_ID": "YOUR_KEY_ID",
        "ASC_ISSUER_ID": "YOUR_ISSUER_ID",
        "ASC_PRIVATE_KEY_PATH": "/absolute/path/to/AuthKey_YOUR_KEY_ID.p8",
        "ASC_VENDOR_NUMBER": "YOUR_VENDOR_NUMBER"
      }
    }
  }
}
```

### Cursor

Add the same `mcpServers` entry to `~/.cursor/mcp.json`, or to `.cursor/mcp.json` in a project:

```json
{
  "mcpServers": {
    "app-store-connect": {
      "command": "node",
      "args": ["/absolute/path/to/asc-mcp-linux/dist/index.js", "--read-only"],
      "env": {
        "ASC_KEY_ID": "YOUR_KEY_ID",
        "ASC_ISSUER_ID": "YOUR_ISSUER_ID",
        "ASC_PRIVATE_KEY_PATH": "/absolute/path/to/AuthKey_YOUR_KEY_ID.p8",
        "ASC_WORKERS": "apps,app_info,versions,screenshots,reviews"
      }
    }
  }
}
```

### Generic stdio client

Any MCP client that launches a process and speaks stdio can use the same command:

```json
{
  "command": "node",
  "args": ["/absolute/path/to/asc-mcp-linux/dist/index.js"],
  "env": {
    "ASC_KEY_ID": "YOUR_KEY_ID",
    "ASC_ISSUER_ID": "YOUR_ISSUER_ID",
    "ASC_PRIVATE_KEY_PATH": "/absolute/path/to/AuthKey_YOUR_KEY_ID.p8"
  }
}
```

## Tool domains

493 tools across 34 domains. Names and Apple paths follow asc-mcp. Descriptions are tagged `[READ]`, `[WRITE]`, or `[DESTRUCTIVE]`. The full list is in [TOOLS.md](TOOLS.md). Tools that were not ported are listed in [docs/OMITTED.md](docs/OMITTED.md).

| Domain | Tools | What it is for |
| --- | ---: | --- |
| accessibility | 6 | Accessibility declarations |
| analytics | 12 | Analytics report requests, segments, sales and finance TSV |
| app_events | 9 | In-app events |
| app_info | 11 | App name, subtitle, privacy URL (`appInfoLocalizations`) |
| apps | 10 | Apps, search, version metadata |
| auth | 2 | `asc_doctor` and `asc_auth_status` |
| beta_app | 10 | TestFlight app localizations and beta review |
| beta_feedback | 8 | TestFlight crashes and screenshots |
| beta_groups | 10 | Beta groups, testers, builds |
| beta_license | 3 | Beta license agreements |
| beta_testers | 12 | Tester create, invite, group membership |
| build_beta | 11 | Build beta details, groups, What to Test |
| build_processing | 4 | Build processing state |
| build_uploads | 6 | Build upload records (not the binary upload state machine) |
| builds | 4 | List and get builds |
| custom_pages | 17 | Custom product pages |
| export_compliance | 5 | Encryption declarations |
| iap | 57 | In-app purchases |
| metrics | 10 | Performance and TestFlight usage metrics |
| ppo | 15 | Product page optimization experiments |
| pre_release | 3 | Pre-release versions |
| pricing | 6 | Territories, price points, availability reads |
| promoted | 5 | Promoted purchases |
| provisioning | 17 | Certificates, profiles, devices |
| review_attachments | 4 | Review attachment records and upload |
| review_submissions | 9 | Create, itemize, and submit for App Review |
| reviews | 8 | Customer reviews and responses |
| sandbox | 3 | Sandbox testers |
| screenshots | 19 | Screenshot and preview sets, upload, reorder, delete |
| subscriptions | 120 | Subscriptions, offers, and localizations |
| users | 10 | Users and roles |
| versions | 19 | Versions, localizations, phased release, age rating, submit, release |
| webhooks | 8 | Webhook records |
| xcode_cloud | 40 | Xcode Cloud products, workflows, and build runs |

App name, subtitle, and privacy URL are app info localizations. Description, keywords, promotional text, what's new, and marketing or support URLs are version localizations.

Destructive tools do not call Apple until `confirm` is `true`. Where the original also requires an id echo (`confirm_screenshot_id`, `confirm_version_id`, and the same pattern), that value must equal the target id.

## Security

Never commit a `.p8` private key, a `.env` file, or a copy of `ASC_PRIVATE_KEY`. `.gitignore` ignores `*.p8`, `.env`, `node_modules`, and `dist`. Keep the key outside the checkout and pass it only through the environment of the MCP process.

## Development

```bash
npm test
npm run build
```

Tests use a generated P-256 key and a mock HTTP transport. They do not call Apple.

`python3 scripts/build-catalog.py` rebuilds `src/manifest/catalog.json` from a local checkout of asc-mcp (`ASC_MCP_REFERENCE`, default `/tmp/asc-mcp`).

## Acknowledgements

This project ports [zelentsov-dev/asc-mcp](https://github.com/zelentsov-dev/asc-mcp), the original Swift implementation by Aleksei Zelentsov, Copyright (c) 2025 Aleksei Zelentsov, MIT License. Tool names, Apple operation bindings, and confirmation rules are adapted from that project. See [NOTICE](NOTICE) and [LICENSE](LICENSE).

This project is not affiliated with Apple.
