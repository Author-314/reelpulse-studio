# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `master` (latest) | Yes |
| Older commits | No |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities, exposed credentials, OAuth bypasses, or SSRF/XSS bugs.

Instead, report vulnerabilities privately using **GitHub Private Vulnerability Reporting** under the repository's **Security → Advisories → Report a vulnerability** tab, or contact [@Author-314](https://github.com/Author-314) directly.

Please include:
- A clear description of the vulnerability and affected file/route
- Steps to reproduce or proof-of-concept
- Potential impact

We aim to acknowledge reports within 72 hours and release a fix promptly once verified.

## Deployment Security Checklist

- Set a strong `DASHBOARD_PASSWORD` and `CRON_SECRET` in Vercel Environment Variables.
- Keep `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`, `META_ACCESS_TOKEN`, and `FB_PAGE_ACCESS_TOKEN` strictly in server-side environment variables (never `NEXT_PUBLIC_*`).
- Never paste production OAuth tokens into issues or pull requests.
