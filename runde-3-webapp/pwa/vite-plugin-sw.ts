import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

// Auch Änderungen an nur einem öffentlichen Bild müssen den Worker aktualisieren.
export function offlineBuch(): Plugin {
  return {
    name: 'offline-buch', apply: 'build', enforce: 'post',
    writeBundle({ dir }) {
      if (!dir) return;
      const hash = createHash('sha256');
      const shell: string[] = [], runtime: string[] = [];
      for (const file of readdirSync(dir, {recursive:true, encoding:'utf8'}).sort()) {
        const name = file.replaceAll('\\', '/');
        if (name === 'sw-manifest.json' || !statSync(join(dir, file)).isFile()) continue;
        const data = readFileSync(join(dir, file));
        hash.update(name).update(data);
        if (name === 'sw.js' || /^bilder\/rezepte\/(?!.*-klein\.webp$)/.test(name)) continue;
        const media = /^(audio|bilder)\//.test(name) && !/^bilder\/(buch|app|figuren)\//.test(name);
        (media ? runtime : shell).push('./' + name);
      }
      const build = hash.digest('hex').slice(0, 20);
      writeFileSync(join(dir, 'sw-manifest.json'), JSON.stringify({build, shell, runtime}));
      const sw = join(dir, 'sw.js');
      writeFileSync(sw, readFileSync(sw, 'utf8').replace('__BUILD__', build));
    },
  };
}
