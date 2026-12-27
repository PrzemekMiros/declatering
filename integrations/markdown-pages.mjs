import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import TurndownService from 'turndown';

// Static Markdown alternatives contain the actual rendered main content.
// This does not claim to implement HTTP Accept negotiation on GitHub Pages.
export default function markdownPages() {
  let config;
  return {
    name: 'simplify-markdown-pages',
    hooks: {
      'astro:config:done': ({ config: resolved }) => { config = resolved; },
      'astro:build:done': async ({ dir }) => {
        const output = fileURLToPath(dir);
        const markdownDir = join(output, 'content');
        await mkdir(markdownDir, { recursive: true });
        const converter = new TurndownService({ headingStyle: 'atx' });
        converter.remove(['script', 'style', 'form', 'button', 'svg']);
        const origin = new URL(config.site).origin;
        let currentUrl = origin;
        converter.addRule('absolute-links', {
          filter: 'a',
          replacement: (content, node) => {
            const href = node.getAttribute('href');
            return href && content.trim() ? `[${content}](${new URL(href, currentUrl).href})` : content;
          },
        });
        converter.addRule('absolute-images', {
          filter: 'img',
          replacement: (_content, node) => {
            const src = node.getAttribute('src');
            return src ? `![${node.getAttribute('alt') || ''}](${new URL(src, currentUrl).href})` : '';
          },
        });
        async function visit(directory) {
          for (const entry of await readdir(directory, { withFileTypes: true })) {
            const path = join(directory, entry.name);
            if (entry.isDirectory()) { if (entry.name !== 'content') await visit(path); continue; }
            if (entry.name !== 'index.html') continue;
            const html = await readFile(path, 'utf8');
            const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
            if (!main) continue;
            const slug = relative(output, directory).replaceAll('\\', '/');
            const route = `${config.base.replace(/\/$/, '')}/${slug ? `${slug}/` : ''}`;
            const url = new URL(route, origin).href;
            currentUrl = url;
            const name = slug ? slug.replaceAll('/', '-') : 'index';
            await writeFile(join(markdownDir, `${name}.md`), `Źródło: ${url}\n\n${converter.turndown(main)}\n`, 'utf8');
          }
        }
        await visit(output);
      },
    },
  };
}
