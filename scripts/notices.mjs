import { readFileSync, readdirSync } from 'node:fs';

const read = file => readFileSync(file, 'utf8').trim();

export function notices() {
  return {
    name: 'portfolio-notices',
    apply: 'build',
    generateBundle(_, bundle) {
      const roots = new Set(['vite', 'tailwindcss', '@fontsource-variable/inter',
        '@fontsource-variable/bricolage-grotesque', '@fontsource/ibm-plex-mono',
        'meshoptimizer', 'ktx-parse'].map(name => 'node_modules/' + name));
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        for (const [id, info] of Object.entries(chunk.modules)) {
          if (!info.renderedLength) continue;
          const path = id.replaceAll('\\', '/').replace(/^\0/, '');
          const match = path.match(/^(.+\/node_modules\/(?:@[^/]+\/)?[^/]+)\//);
          if (match) roots.add(match[1]);
        }
      }
      const sections = new Set();
      for (const root of roots) {
        const { name, version } = JSON.parse(read(root + '/package.json'));
        const file = readdirSync(root).find(f => /^licen[sc]e(\.(md|txt))?$/i.test(f));
        if (!file) this.error('Missing license for ' + name);
        let body = read(root + '/' + file);
        if (name === 'vite') body = body.split('# Licenses of bundled dependencies')[0].trim();
        const label = name === 'ktx-parse' ? 'ktx-parse (embedded in Three.js)' : name + ' ' + version;
        sections.add(label + '\n\n' + body);
      }
      const extras = [
        ['Feather icons via Lucide', 'feather'],
        ['Basis Universal via Three.js', 'basis-notice'],
        ['Basis Universal license', 'basis'],
        ['zstddec via Three.js', 'zstddec'],
        ['Zstandard', 'zstd'],
      ].map(([title, file]) => title + '\n\n' + read('licenses/' + file + '.txt'));
      extras.push('MeshoptDecoder via Three.js\nCopyright (C) 2016-2022, by Arseny Kapoulkine (arseny.kapoulkine@gmail.com)\nMIT terms as printed under meshoptimizer above.');
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source: source + '\n' });
      emit('source-license.txt', read('LICENSE'));
      emit('assets-license.txt', read('ASSET-LICENSE.txt'));
      emit('third-party-notices.txt', ['Mini Quang | Third-party notices', ...[...sections].sort(), ...extras].join('\n\n--------------------\n\n'));
    },
  };
}
