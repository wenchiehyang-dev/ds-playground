import { useContext, useState, type ReactNode } from 'react';
import { Bell, Search } from 'lucide-react';
import { AppShell, Avatar, Breadcrumb, Button, SideNav, TextField, TopNav } from 'ds-playground';
import { ViewerControls } from '../../ViewerControls';
import { ViewerContext } from '../../viewerContext';
import { Logo, LogoMark } from './brand';
import { PRODUCT_NAME, useBrand } from './useBrand';
import { LINK_TARGET, LINKS, linkFor, NAV, PARENT } from './nav';
import styles from './shared.module.css';

// The page frame every screen shares, like FxDashboardV3 set it up: AppShell flat (compact), SideNav on the left
// (collapsible, resizable, the product logo, the viewer's controls at the top of its footer), TopNav over main.
// Nav items open other prototypes through the viewer (shared/nav.ts), keeping the brand and theme.

// Mock account photo: Unsplash, free license (Vitaly Gariev). Falls back to the initials if it can't load.
const AVATAR = 'https://images.unsplash.com/photo-1758518727888-ffa196002e59?auto=format&fit=facearea&facepad=3&w=96&h=96&q=80';

/** Collapsed or not, and the width the user dragged to, survive moving between screens (each screen mounts its own SideNav). */
let navCollapsed = false;
let navWidth: number | null = null;

export type ProductShellProps = {
  /** This screen's slug: marks its nav item and top link as current. */
  page: string;
  /** Page title (AppShell.Header). A page under a parent (shared/nav.ts PARENT) gets a breadcrumb above it. */
  title: string;
  /** Right side of the header, e.g. the "as of" line or the screen's one primary action. */
  headerActions?: ReactNode;
  /** A SidePanel, or nothing. */
  panel?: ReactNode;
  /** Nav footer under the viewer controls: market status. Default: exchanges closed after the 14 Dec close. */
  status?: ReactNode;
  children: ReactNode;
};

export function ProductShell({ page, title, headerActions, panel, status, children }: ProductShellProps) {
  const viewer = useContext(ViewerContext);
  const brand = useBrand();
  const [collapsed, setCollapsed] = useState(navCollapsed);
  // Outside the viewer (no context) the links only mark themselves current.
  const [localPage, setLocalPage] = useState(page);
  const current = viewer ? page : localPage;
  const open = (slug: string) => (viewer ? viewer.open(slug) : setLocalPage(slug));
  const parent = PARENT[page];
  const breadcrumb = parent && (
    <Breadcrumb
      items={[{ label: parent.label, value: parent.value }]}
      endsAtCurrent={false}
      onNavigate={open}
    />
  );

  return (
    <AppShell
      data-density="compact"
      frame="flat"
      nav={
        <SideNav
          aria-label={PRODUCT_NAME[brand]}
          collapsible
          resizable
          defaultWidth={navWidth ?? undefined}
          onWidthChange={(next) => {
            navWidth = next;
          }}
          collapsed={collapsed}
          onCollapsedChange={(next) => {
            navCollapsed = next;
            setCollapsed(next);
          }}
          header={<Logo />}
          mark={<LogoMark />}
          items={[]}
          sections={[{ label: 'Pinned pages', items: NAV }]}
          value={current}
          onChange={open}
          footer={
            <>
              <ViewerControls />
              {status ?? <ExchangeStatus />}
            </>
          }
        />
      }
      topBar={
        <TopNav
          aria-label="Sections"
          links={LINKS}
          value={linkFor(current)}
          onChange={(link) => open(LINK_TARGET[link])}
          search={<TextField label="Search markets" hideLabel variant="search" icon={Search} placeholder="Search" shortcut="⌘K" />}
          actions={
            <>
              <Button variant="ghost" size="sm" icon={Bell} iconOnly indicator aria-label="Alerts, 3 unread" />
              <Avatar initials="WY" name="Your account" src={AVATAR} />
            </>
          }
        />
      }
      header={<AppShell.Header title={title} size="xl" actions={headerActions} breadcrumb={breadcrumb} />}
      panel={panel}
    >
      {children}
    </AppShell>
  );
}

/**
 * Nav footer: exchange status (a mock: closed after the 14 Dec close) and the next open. `note`: which prices are
 * samples, for a screen that mixes in live ones.
 */
export function ExchangeStatus({ note = 'Sample prices, not live' }: { note?: string }) {
  return (
    <div className={styles.status}>
      <span className={styles.statusLine}>
        <span className={styles.statusDotClosed} aria-hidden="true" />
        Euronext · Xetra closed
      </span>
      <span className={styles.statusTerm}>
        Next open
        <span className={styles.statusValue}>Tue 15 Dec, 09:00 CET</span>
      </span>
      <span className={styles.statusTerm}>{note}</span>
    </div>
  );
}

/** Nav footer for the screens on live ECB rates: markets open and the next fixing. */
export function FixingStatus({ nextFixing }: { nextFixing: string }) {
  return (
    <div className={styles.status}>
      <span className={styles.statusLine}>
        <span className={styles.statusDotOpen} aria-hidden="true" />
        Markets open
      </span>
      <span className={styles.statusTerm}>
        Next ECB fixing
        <span className={styles.statusValue}>{nextFixing}</span>
      </span>
      <span className={styles.statusTerm}>Source: ECB via Frankfurter</span>
    </div>
  );
}

/** Header "as of" line. */
export const AsOf = ({ children }: { children: ReactNode }) => <span className={styles.asOf}>{children}</span>;

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
/** A time of day in the viewer's time zone, with seconds, e.g. "11:52:07": the live line's "checked" or "updated" time. */
export const Clock = ({ at }: { at: Date }) => (
  <time className={styles.liveTime} dateTime={at.toISOString()}>
    {clock.format(at)}
  </time>
);

/**
 * Header live line, for a screen on a real data source: a dot (the up color while the source answers, subtle when
 * it doesn't), then what is fresh and when, e.g. "As of 15 Dec 2026, 16:00 CET · checked 11:52:07". The text says
 * the state too, so the dot is decorative. `action`: a refresh button after it.
 * Only for real data: a sample screen keeps its plain `AsOf` line.
 */
export function LiveStatus({ connected, children, action }: { connected: boolean; children: ReactNode; action?: ReactNode }) {
  return (
    <span className={styles.live}>
      <span className={connected ? styles.statusDotOpen : styles.statusDotClosed} aria-hidden="true" />
      <span>{children}</span>
      {action}
    </span>
  );
}
