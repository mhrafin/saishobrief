Find the documentation of this project on ./docs folder.

# Constitution

## Principle 1

Always try to use tailwindcss classes before creating custom theme variables. If something barely misses a tailwindcss class, consider using tailwindcss class instead of creating a custom theme variables. Only if it completely misses any tailwindcss classes, then create theme variables, https://tailwindcss.com/docs/theme . Prioritize DRY when creating theme variables. Using raw values on css is the last resort.

## Principle 2

Use icons from packages instead of creating your own. If you can't find any icon to the exact match use something that is the most similar.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
