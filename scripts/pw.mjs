// Playwright z cache npx na Maxie (bez instalacji w repo). Inne miejsce: PLAYWRIGHT_DIR=/ścieżka/do/node_modules/playwright
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const dir = process.env.PLAYWRIGHT_DIR || execSync(`find ~/.npm/_npx -maxdepth 4 -type d -name playwright -path "*node_modules*" | head -1`, { shell: '/bin/bash' }).toString().trim();
if (!dir) throw new Error('Nie znalazłem Playwrighta. Odpal raz: npx playwright --version');
export const { chromium, devices } = createRequire(import.meta.url)(dir);
