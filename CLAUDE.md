# Repo Structure

Backend

- types are defined in `src/lib/shared/types`
- client-side API queries (via svelte-query, or fetch) are in `src/lib/client/api`
- the database tables, models are described in `src/lib/server/db/schema.ts`

# Code Standards and Style

## General

- Avoid adding extraneous comments
- Use ES modules (import/export) syntax, not CommonJS (require)
- In objects, interfaces, keep attributes sorted alphabetically
- Keep import statements sorted by name; first '@' (organization) packages, then regular packages, then absolute project-specific import statements, and finally relative local import statements. Each section should be sorted alphabetically. E.g. `@threlte/core`, then `lodash`, then `$app/stores`, then `../sidebar.svelte`
- Destructure imports when possible (eg. import { foo } from 'bar')

## Frontend

- This repo's frontend is implemented in Svelte, with the flowbite-svelte component library, styled with tailwind-css
- Use Svelte 5 syntax (runes, onclick handler prop is 'onclick', etc.)
- Prefer using tailwind-css styling over raw css where possible
- Prefer using flowbite-svelte components where appropriate (e.g. <Button> instead of <button>)
- Do not use flowbite-svelte icons, use icons from the unplugin-icons package, e.g. `import PlayArrow from 'virtual:icons/ic/baseline-play-arrow';`; I use the 'Google Material Icons' library.
- Every custom component should have a story

## Backend

# Workflow

- Prefer running single tests, and not the whole test suite, for performance
