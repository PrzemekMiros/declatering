import type { APIRoute } from 'astro';
import { withBase } from '../utils/urls';

export const GET: APIRoute = ({ site }) => {
  const scope = withBase('/');
  const sitemap = new URL(withBase('/sitemap-index.xml'), site).href;
  return new Response([
    '# Publish these rules at the origin root /robots.txt.',
    '# A copy in a project subdirectory is not used by crawlers.',
    '# Merge with existing host rules; this policy covers only this site.',
    '# Content Signals vocabulary: https://contentsignals.org/',
    '# search: search indexing; ai-input: AI answers; ai-train: model training.',
    '',
    'User-agent: *',
    `Allow: ${scope}`,
    `Content-Signal: ${scope} search=yes, ai-input=yes, ai-train=no`,
    '',
    'User-agent: OAI-SearchBot',
    'User-agent: ChatGPT-User',
    'User-agent: Claude-SearchBot',
    'User-agent: Claude-User',
    `Allow: ${scope}`,
    '',
    'User-agent: GPTBot',
    'User-agent: ClaudeBot',
    `Disallow: ${scope}`,
    '',
    `Sitemap: ${sitemap}`,
    '',
  ].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
