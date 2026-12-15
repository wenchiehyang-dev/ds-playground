import { useState, type MouseEvent } from 'react';
import { CalendarDays, Newspaper } from 'lucide-react';
import { Flag, SidePanel, Skeleton, StateMessage, SymbolLogo, Tabs, Tag, WidgetGrid } from 'ds-playground';
import { AsOf, ProductShell } from '../shared/ProductShell';
import { EVENTS, NEWS, type CalendarEvent, type NewsStory, type Topic } from '../shared/markets';
import { part, useSample, type Loadable } from '../shared/sample';
import { NotReady, Widget } from '../shared/widgets';
import shared from '../shared/shared.module.css';
import styles from './News.module.css';

// News. Job: "What is moving my markets today, and what is coming up this week?" Headlines newest first, filtered
// by topic; picking one shows its summary in the side panel; the week's economic calendar beside them. The stories
// are made-up samples from a fictional desk (shared/markets.ts): no news feed is wired up.

type NewsData = { stories: NewsStory[]; events: CalendarEvent[] };

/** Topic tabs (5 at most): rates and FX share one. */
const TABS: { value: string; label: string; topics: Topic[] | null }[] = [
  { value: 'all', label: 'All', topics: null },
  { value: 'markets', label: 'Markets', topics: ['Markets'] },
  { value: 'fx-rates', label: 'FX & rates', topics: ['FX', 'Rates'] },
  { value: 'companies', label: 'Companies', topics: ['Companies'] },
  { value: 'commodities', label: 'Commodities', topics: ['Commodities'] },
];

const build = (): NewsData => ({ stories: NEWS, events: EVENTS });

export function News() {
  const { state, retry } = useSample(build);
  return <NewsView state={state} onRetry={retry} />;
}

export function NewsView({ state, onRetry }: { state: Loadable<NewsData>; onRetry: () => void }) {
  const stories = part(state, (d) => d.stories);
  const [storyId, setStoryId] = useState(NEWS[0].id);
  const story = part(stories, (list) => list.find((s) => s.id === storyId) ?? list[0]);

  return (
    <ProductShell
      page="news"
      title="News"
      headerActions={state.status === 'ready' ? <AsOf>Sample headlines · 15 Dec 2026, 08:30 CET</AsOf> : undefined}
      panel={<StoryPanel state={story} onRetry={onRetry} />}
    >
      <WidgetGrid fill>
        <WidgetGrid.Item span={8}>
          <Widget
            title="Headlines"
            icon={Newspaper}
            state={stories}
            onRetry={onRetry}
            loading={<Skeleton lines={16} label="Loading headlines" />}
            errorTitle="Couldn't load news"
            emptyTitle="No news yet"
            emptyDescription="Headlines about your markets show up here."
          >
            {(list) => (
              <Tabs
                aria-label="Topic"
                size="sm"
                items={TABS.map((tab) => {
                  const shown = tab.topics ? list.filter((s) => tab.topics!.includes(s.topic)) : list;
                  return {
                    value: tab.value,
                    label: `${tab.label} ${shown.length}`,
                    content: shown.length ? (
                      <Headlines stories={shown} selected={story.status === 'ready' ? story.data.id : ''} onSelect={setStoryId} />
                    ) : (
                      <StateMessage tone="empty" title={`No ${tab.label.toLowerCase()} news`} />
                    ),
                  };
                })}
              />
            )}
          </Widget>
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4}>
          <Widget
            title="This week"
            icon={CalendarDays}
            state={part(state, (d) => d.events)}
            onRetry={onRetry}
            loading={<Skeleton lines={10} label="Loading calendar" />}
            errorTitle="Couldn't load the calendar"
            emptyTitle="Nothing scheduled"
          >
            {(events) => (
              <ul className={shared.list} aria-label="Economic calendar, this week, times in CET">
                {events.map((e) => (
                  <li key={e.id} className={shared.listRow}>
                    <Flag country={e.region} />
                    <span className={shared.rowMain}>
                      <span className={shared.rowTitle}>{e.event}</span>
                      <span className={shared.rowMeta}>
                        {e.day} · {e.time} CET{e.previous && ` · previous ${e.previous}`}
                      </span>
                    </span>
                    {e.consensus && (
                      <span className={shared.rowValues}>
                        <span className={shared.num}>{e.consensus}</span>
                        <span className={shared.rowMeta}>Expected</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Widget>
        </WidgetGrid.Item>
      </WidgetGrid>
    </ProductShell>
  );
}

function Headlines({ stories, selected, onSelect }: { stories: NewsStory[]; selected: string; onSelect: (id: string) => void }) {
  // The articles don't exist: a headline opens its summary in the panel instead of navigating.
  const pick = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onSelect(id);
  };
  return (
    <ul className={styles.headlines} aria-label="Headlines, newest first">
      {stories.map((s) => (
        <li key={s.id} className={styles.headline}>
          <SymbolLogo symbol={s.symbol} {...s.logo} />
          <span className={styles.headlineBody}>
            <span className={styles.meta}>
              {s.topic} · {s.when} · {s.source}
            </span>
            <a className={styles.link} href={`#story-${s.id}`} aria-current={s.id === selected ? 'true' : undefined} onClick={pick(s.id)}>
              {s.headline}
            </a>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The picked story. One SidePanel for every state, so collapsing or resizing it survives loading. */
function StoryPanel({ state, onRetry }: { state: Loadable<NewsStory>; onRetry: () => void }) {
  return (
    <SidePanel title="Story" icon={Newspaper}>
      {state.status === 'ready' ? (
        <article className={styles.story}>
          <span className={styles.storyTop}>
            <SymbolLogo symbol={state.data.symbol} {...state.data.logo} />
            <Tag size="sm">{state.data.symbol}</Tag>
          </span>
          <h2 className={styles.storyTitle}>{state.data.headline}</h2>
          <p className={styles.meta}>
            {state.data.topic} · {state.data.when} · {state.data.source}
          </p>
          <p className={styles.storyText}>{state.data.summary}</p>
          <p className={styles.meta}>A sample story: the full article doesn't exist.</p>
        </article>
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={8} label="Loading story" />} errorTitle="Couldn't load news" emptyTitle="No story picked" />
      )}
    </SidePanel>
  );
}
