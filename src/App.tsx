import { Component, useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Card, Select } from 'ds-playground';
import { prototypes, type Prototype } from './prototypes';
import { ViewerContext } from './viewerContext';
import './App.css';

// Prototype viewer: a top bar (prototype, variant, brand, theme) and the selected screen.
// A screen can show the same controls itself (<ViewerControls /> in its SideNav footer); the top bar then hides.
// Routes live in the hash so they work with the plain Vite dev server:
//   #/                         index of all prototypes
//   #/<slug>[/<variant>]       a prototype, optionally one of its variants
//   ...?brand=b                Brand B (default: Brand A)
//   ...?theme=dark|light       theme (default: the prototype's defaultTheme, else dark)
// data-brand and data-theme go on <html>, so the whole page (body background included) switches.

type Brand = 'a' | 'b';
type Theme = 'light' | 'dark';
/** `theme` is only set when chosen explicitly; otherwise the prototype's default applies. */
type Route = { slug: string; variant: string; brand: Brand; theme?: Theme };

function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [slug = '', variant = ''] = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query);
  const brand = params.get('brand') === 'b' ? 'b' : 'a';
  const themeParam = params.get('theme');
  const theme = themeParam === 'dark' || themeParam === 'light' ? themeParam : undefined;
  return { slug, variant, brand, theme };
}

function toHash({ slug, variant, brand, theme }: Route): string {
  const path = '#/' + [slug, variant].filter(Boolean).join('/');
  const params = new URLSearchParams();
  if (brand === 'b') params.set('brand', 'b');
  if (theme) params.set('theme', theme);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function useRoute(): [Route, (route: Route) => void] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const navigate = (route: Route) => {
    window.location.hash = toHash(route);
  };
  return [parseHash(hash), navigate];
}

export default function App() {
  const [route, navigate] = useRoute();
  const prototype = prototypes.find((p) => p.slug === route.slug);
  const variant = prototype?.variants?.find((v) => v.slug === route.variant);
  const Screen = variant?.component ?? prototype?.component;
  const theme: Theme = route.theme ?? prototype?.defaultTheme ?? 'dark';

  useEffect(() => {
    document.documentElement.dataset.brand = route.brand;
    document.documentElement.dataset.theme = theme;
  }, [route.brand, theme]);

  useEffect(() => {
    const parts = [variant?.name, prototype?.name ?? (route.slug ? 'Not found' : 'Prototypes'), 'DS Playground'];
    document.title = parts.filter(Boolean).join(' · ');
  }, [prototype, variant, route.slug]);

  // Screens that show <ViewerControls /> dock the controls; while any does, the top bar is hidden.
  const [docked, setDocked] = useState(0);
  const dock = useCallback(() => {
    setDocked((n) => n + 1);
    return () => setDocked((n) => n - 1);
  }, []);

  const home = toHash({ ...route, slug: '', variant: '', theme: undefined });
  const viewer = useMemo(
    () => ({
      dock,
      controls: (
        <div className="viewer-docked">
          <a className="viewer-docked-home" href={home}>
            DS Playground
          </a>
          <Select
            label="Prototype"
            value={prototype?.slug ?? ''}
            onChange={(e) => navigate({ ...route, slug: e.target.value, variant: '', theme: undefined })}
            options={[{ value: '', label: 'All prototypes' }, ...prototypes.map((p) => ({ value: p.slug, label: p.name }))]}
          />
          {prototype?.variants && (
            <Select
              label="State"
              value={variant?.slug ?? ''}
              onChange={(e) => navigate({ ...route, variant: e.target.value })}
              options={[{ value: '', label: 'Default' }, ...prototype.variants.map((v) => ({ value: v.slug, label: v.name }))]}
            />
          )}
          <div className="viewer-docked-row">
            <Select
              label="Brand"
              value={route.brand}
              onChange={(e) => navigate({ ...route, brand: e.target.value as Brand })}
              options={[
                { value: 'a', label: 'A' },
                { value: 'b', label: 'B' },
              ]}
            />
            <Select
              label="Theme"
              value={theme}
              onChange={(e) => navigate({ ...route, theme: e.target.value as Theme })}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
          </div>
        </div>
      ),
    }),
    // navigate is recreated each render but only writes the hash; route parts cover what the fields show.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dock, home, prototype, variant, route.slug, route.variant, route.brand, route.theme, theme],
  );

  return (
    <ViewerContext.Provider value={viewer}>
      <div className="viewer">
        {/* Viewer chrome: a slim neutral toolbar, visually separate from the prototype below.
            Native selects on purpose: the design system Select has no small/inline-label size yet. */}
        <header className="viewer-toolbar" hidden={docked > 0}>
          <a className="viewer-home" href={toHash({ ...route, slug: '', variant: '', theme: undefined })}>
            DS Playground
          </a>
          <div className="viewer-controls">
            <ToolbarSelect
              label="Prototype"
              value={prototype?.slug ?? ''}
              onChange={(value) => navigate({ ...route, slug: value, variant: '', theme: undefined })}
              options={[
                { value: '', label: 'All prototypes' },
                ...prototypes.map((p) => ({ value: p.slug, label: p.name })),
              ]}
            />
            {prototype?.variants && (
              <ToolbarSelect
                label="State"
                value={variant?.slug ?? ''}
                onChange={(value) => navigate({ ...route, variant: value })}
                options={[
                  { value: '', label: 'Default' },
                  ...prototype.variants.map((v) => ({ value: v.slug, label: v.name })),
                ]}
              />
            )}
            <ToolbarSelect
              label="Brand"
              value={route.brand}
              onChange={(value) => navigate({ ...route, brand: value as Brand })}
              options={[
                { value: 'a', label: 'Brand A' },
                { value: 'b', label: 'Brand B' },
              ]}
            />
            <ToolbarSelect
              label="Theme"
              value={theme}
              onChange={(value) => navigate({ ...route, theme: value as Theme })}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
          </div>
        </header>

        <div className="viewer-stage">
          {!route.slug ? (
            <PrototypeIndex brand={route.brand} />
          ) : Screen ? (
            <ErrorBoundary key={toHash(route)}>
              <Screen />
            </ErrorBoundary>
          ) : (
            <Message title="Prototype not found">
              No prototype is registered as “{route.slug}
              {route.variant && `/${route.variant}`}”.{' '}
              <a href={toHash({ ...route, slug: '', variant: '', theme: undefined })}>See all prototypes</a>.
            </Message>
          )}
        </div>
      </div>
    </ViewerContext.Provider>
  );
}

function ToolbarSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="viewer-select">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function PrototypeIndex({ brand }: { brand: Brand }) {
  return (
    <main className="viewer-index">
      <h1 className="viewer-heading">Prototypes</h1>
      <ul className="viewer-list">
        {prototypes.map((p: Prototype) => (
          <li key={p.slug}>
            <Card title={<a href={toHash({ slug: p.slug, variant: '', brand })}>{p.name}</a>}>
              <p className="viewer-description">{p.description}</p>
              {p.variants && (
                <p className="viewer-variants">
                  States:{' '}
                  {p.variants.map((v, i) => (
                    <span key={v.slug}>
                      {i > 0 && ', '}
                      <a href={toHash({ slug: p.slug, variant: v.slug, brand })}>{v.name}</a>
                    </span>
                  ))}
                </p>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="viewer-message">
      <Card title={title}>{children}</Card>
    </main>
  );
}

/** Keeps the viewer usable when one prototype throws while rendering. */
class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <Message title="This prototype crashed">
          <code>{this.state.error.message}</code> See the browser console for details.
        </Message>
      );
    }
    return this.props.children;
  }
}
