import type { APIRoute } from 'astro';
import { navigation } from '../data/site';
import { withBase } from '../utils/urls';

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(withBase(path), site).href;
  const links = [{ label: 'Strona główna', href: '/' }, ...navigation];
  return new Response([
    '# simplify - Kasia Zaremba',
    '',
    '> Decluttering i organizacja przestrzeni dopasowana do codziennego życia.',
    '',
    '## Strony',
    ...links.map(({ label, href }) => `- [${label}](${url(href)})`),
    '',
    '## Treści w Markdown',
    ...links.map(({ label, href }) => `- [${label}](${url(`/content/${href.replaceAll('/', '') || 'index'}.md`)})`),
    '',
    '## Kontakt',
    `- [Formularz kontaktowy](${url('/kontakt/')}#formularz)`,
    '',
    'Serwis informacyjny. Brak publicznego API, rejestracji agentów i usług MCP/A2A.',
    '',
  ].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
