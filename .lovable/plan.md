

## Problem

The Netlify build fails because the `prerender-buildhooks` extension requires Node 20, but the build environment is using Node 18 despite `NODE_VERSION = "20"` being set in `netlify.toml`. The environment variable in the config may be getting overridden by Netlify's default or site-level settings.

## Fix

Two changes to ensure Node 20 is enforced:

1. **Add `.nvmrc` file** at project root containing `20` -- this is a more reliable way to pin the Node version that Netlify respects regardless of config precedence.

2. **Add `engines` field to `package.json`** specifying `"node": ">=20"` as a secondary safeguard.

These are belt-and-suspenders measures. The `.nvmrc` file is the most reliable method per Netlify's own documentation and will take precedence.

## Files

| File | Change |
|------|--------|
| `.nvmrc` | Create with content `20` |
| `package.json` | Add `"engines": { "node": ">=20" }` |

