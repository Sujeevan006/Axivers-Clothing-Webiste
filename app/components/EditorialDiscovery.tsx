'use client';
import { useCopy, Heading, heading } from './Content';
import { story, StoryCard } from './Journal';
export function EditorialDiscovery() {
  const { f, items, docs, failed } = useCopy();
  const cards = items('discovery').flatMap((i) => {
    const data = story(docs['article-' + i.article], failed, i);
    return data ? [<StoryCard data={data} key={i.id} button={i.button} />] : [];
  });
  return cards.length || heading(f.discovery) ? (
    <section className="discovery-section site-shell">
      <Heading v={f.discovery} />
      {!!cards.length && <div className="discovery-grid">{cards}</div>}
    </section>
  ) : null;
}
