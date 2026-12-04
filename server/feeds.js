// Martingale — flux RSS 2.0, JSON Feed 1.1, plan du site.
import { composeIssue, addDays } from '../shared/calendar.js';
import { MODELS, ALGORITHMS, PATTERNS } from '../shared/content/index.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\$([^$]+)\$/g, '$1');
const rfc822 = (iso) => new Date(`${iso}T06:00:00+01:00`).toUTCString();

function lastIssues(today, n) {
  return Array.from({ length: n }, (_, k) => addDays(today, -k)).filter((d) => d >= '2026-12-02').map((d) => composeIssue(d));
}

const summaryOf = (is) => `${plain(is.model.dek)} Lecture du jour : ${Math.ceil(is.budget.total)} minutes.`;

export function rss(origin, today) {
  const items = lastIssues(today, 14).map((is) => `
    <item>
      <title>${esc(`N° ${is.number} — ${is.model.title}`)}</title>
      <link>${origin}/#m-${is.model.slug}</link>
      <guid isPermaLink="false">martingale-${is.date}</guid>
      <pubDate>${rfc822(is.date)}</pubDate>
      <category>${esc(is.model.category)}</category>
      <description>${esc(summaryOf(is))}</description>
    </item>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Martingale</title>
    <link>${origin}/</link>
    <atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>La finance quantitative, un modèle par jour, dix minutes de lecture.</description>
    <language>fr-FR</language>${items}
  </channel>
</rss>`;
}

export function jsonFeed(origin, today) {
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'Martingale',
    home_page_url: `${origin}/`,
    feed_url: `${origin}/feed.json`,
    language: 'fr-FR',
    items: lastIssues(today, 14).map((is) => ({
      id: `martingale-${is.date}`,
      url: `${origin}/#m-${is.model.slug}`,
      title: `N° ${is.number} — ${is.model.title}`,
      summary: summaryOf(is),
      content_text: [is.model.dek, ...is.model.intuition, ...is.model.takeaways].map(plain).join('\n\n'),
      date_published: new Date(`${is.date}T06:00:00+01:00`).toISOString(),
      tags: [is.model.category],
    })),
  };
}

export function sitemap(origin) {
  const urls = ['', '#modeles', '#algorithmes', '#figures', '#atlas', '#revue', '#colophon',
    ...MODELS.map((m) => `#m-${m.slug}`), ...ALGORITHMS.map((a) => `#a-${a.slug}`), ...PATTERNS.map((p) => `#f-${p.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(`${origin}/${u}`)}</loc></url>`).join('\n')}
</urlset>`;
}
