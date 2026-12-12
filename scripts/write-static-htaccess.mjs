// Postbuild: Apache/LiteSpeed (Hostinger) cache rule for Next's hashed build files.
// Next refuses a `_next` folder inside public/, so this file is written into out/ after export.
// The root rules (404 page, no-cache HTML, etc.) live in public/.htaccess.
import { existsSync, writeFileSync } from "node:fs";

const dir = "out/_next/static";
if (!existsSync(dir)) {
  console.warn(`· ${dir} not found, skipping .htaccess`);
} else {
  writeFileSync(
    `${dir}/.htaccess`,
    `# Build files have a content hash in their name, so they can be cached for a year
<IfModule mod_headers.c>
  Header set Cache-Control "public, max-age=31536000, immutable"
</IfModule>
`,
  );
}
