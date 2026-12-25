# LicenseLogger.com

Marketing site for [LicenseLogger](https://licenselogger.com). Static HTML on GitHub Pages.

The instructor desk lives at [app.licenselogger.com](https://app.licenselogger.com) (separate repo).

## GoDaddy DNS (nameservers stay at GoDaddy)

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `fvarallo5.github.io` |
| proxied | `app` | Instructor desk on the Cloudflare Worker `license-logger` at https://app.licenselogger.com. Not this repo and not `fvarallo5.github.io`. |

Remove the parking A records (`3.33.130.190`, `15.197.148.33`) when you add GitHub’s.

`app` is the instructor desk, deployed as the Cloudflare Worker `license-logger` (backend plan push runbook). Checked Dec 25, 2026: `https://app.licenselogger.com` responds with that desk (Cloudflare, Supabase in the content-security policy), and `https://licenselogger.com` responds with GitHub Pages headers. Public DNS for `app` is Cloudflare anycast (`104.21.16.1`, `104.21.32.1`); this table does not guess the registrar target behind the proxy.

UltraForge LLC · support.ultraforgellc@gmail.com
