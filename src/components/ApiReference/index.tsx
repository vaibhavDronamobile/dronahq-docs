import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import Highlight, { defaultProps, type Language } from 'prism-react-renderer';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { usePrismTheme } from '@docusaurus/theme-common';
import { ALL_ENDPOINTS, API_CATALOG } from './data/catalog';
import styles from './styles.module.scss';
import type { ApiParam, CatalogEndpoint, CatalogSection } from './types';

type PaneId = 'curl' | 'payload' | 'response';

const PANES: { id: PaneId; label: string }[] = [
  { id: 'curl', label: 'cURL' },
  { id: 'payload', label: 'Payload' },
  { id: 'response', label: 'Response' },
];

/** Backticked runs as code, the rest as text. */
const withInlineCode = (text: string): ReactNode =>
  text.split('`').map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part));

const Method = ({ method }: { method: string }) => (
  <span className={clsx(styles.method, styles[`method${method}`])}>{method}</span>
);

const Chevron = () => (
  <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const CodePane = ({ code, language, label }: { code: string; language: Language; label: string }) => {
  const theme = usePrismTheme();
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <div className={styles.code}>
      <button type="button" className={styles.copy} onClick={copy} aria-label={`Copy ${label}`}>
        <span aria-live="polite">{copied === 'yes' ? 'Copied' : copied === 'failed' ? "Couldn't copy" : 'Copy'}</span>
      </button>
      <Highlight {...defaultProps} theme={theme} code={code} language={language}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className={className} style={style} tabIndex={0}>
            {tokens.map((line, i) => (
              <div {...getLineProps({ line })} key={i}>
                <span className={styles.lineNumber} data-line={i + 1} aria-hidden="true" />
                {line.map((token, j) => (
                  <span {...getTokenProps({ token })} key={j} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
};

const ParamsTable = ({ params }: { params: ApiParam[] }) => (
  <section className={styles.params}>
    <h2>
      Parameters <span>{params.length}</span>
    </h2>
    <div className={styles.tableWrap}>
      <table>
        <thead>
          <tr>
            <th>Parameter</th>
            <th>In</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {params.map(param => (
            <tr key={`${param.in}:${param.name}`}>
              <td>
                <code>{param.name}</code>
                {param.required && <span className={styles.required}>required</span>}
              </td>
              <td>{param.in}</td>
              <td>{param.type}</td>
              <td>{withInlineCode(param.description)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

const EndpointView = ({ endpoint }: { endpoint: CatalogEndpoint }) => {
  const [pane, setPane] = useState<PaneId>('curl');
  const [exampleId, setExampleId] = useState(endpoint.examples?.[0]?.id);
  const example = endpoint.examples?.find(x => x.id === exampleId);
  const shown = example ?? endpoint;
  const note = endpoint.note(exampleId);
  const params = endpoint.params(exampleId);

  const panes: Record<PaneId, { code: string; caption: string }> = {
    curl: { code: shown.curl, caption: 'cURL request' },
    payload: { code: shown.requestJson, caption: endpoint.requestLabel },
    response: { code: shown.responseJson, caption: example?.responseLabel ?? endpoint.responseLabel },
  };

  return (
    <>
      <div className={clsx(styles.request, params.length > 0 && styles.requestWithParams)}>
        <header>
          <h1>{endpoint.label}</h1>
          <div className={styles.route}>
            <Method method={endpoint.method} />
            <code>{endpoint.path}</code>
          </div>
          <p>{withInlineCode(endpoint.summary)}</p>
        </header>

        {note && (
          <div role="note" className={styles.note}>
            {note}
          </div>
        )}

        {endpoint.examples && (
          <label className={styles.example}>
            <span>{endpoint.examplesLabel ?? 'Example'}</span>
            <select value={exampleId} onChange={e => setExampleId(e.target.value)}>
              {endpoint.examples.map(x => (
                <option key={x.id} value={x.id}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className={styles.tabs}>
          {PANES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={pane === id}
              className={clsx(pane === id && styles.tabActive)}
              onClick={() => setPane(id)}
            >
              {label}
            </button>
          ))}
          <span className={styles.caption}>{panes[pane].caption}</span>
        </div>
        <CodePane
          key={`${pane}~${exampleId ?? ''}`}
          code={panes[pane].code}
          language={pane === 'curl' ? 'bash' : 'json'}
          label={PANES.find(p => p.id === pane)!.label}
        />
      </div>
      {params.length > 0 && <ParamsTable params={params} />}
    </>
  );
};

const EndpointLink = ({
  endpoint,
  active,
  standalone,
  onPick,
}: {
  endpoint: CatalogEndpoint;
  active: boolean;
  standalone?: boolean;
  onPick: () => void;
}) => (
  <a
    href={`#${endpoint.key}`}
    aria-current={active ? 'true' : undefined}
    className={clsx(styles.endpoint, standalone && styles.endpointStandalone, active && styles.endpointActive)}
    onClick={onPick}
  >
    <span>{endpoint.label}</span>
    <Method method={endpoint.method} />
  </a>
);

/** Every public API in one page: the endpoints on the left, the picked one on the right. */
export default function ApiReference(): JSX.Element {
  const { hash } = useLocation();
  // The built page always shows the first endpoint; the one in the URL takes over in the browser.
  const isBrowser = useIsBrowser();
  const active = (isBrowser && ALL_ENDPOINTS.find(e => `#${e.key}` === hash)) || ALL_ENDPOINTS[0];

  const [openSections, setOpenSections] = useState<string[]>([ALL_ENDPOINTS[0].sectionKey]);
  const [listOpen, setListOpen] = useState(false);
  const paneRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpenSections(open => (open.includes(active.sectionKey) ? open : [...open, active.sectionKey]));
    if (paneRef.current) paneRef.current.scrollTop = 0;
  }, [active]);

  // An endpoint opened from a link can be far down the list.
  useEffect(() => {
    if (openSections.includes(active.sectionKey)) {
      listRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
    }
    // Only when the endpoint changes: opening another group must not move the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, openSections.includes(active.sectionKey)]);

  useEffect(() => {
    if (!listOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setListOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [listOpen]);

  const closeList = () => setListOpen(false);

  const renderSection = (section: CatalogSection) => {
    if (section.endpoints.length === 1) {
      const [endpoint] = section.endpoints;
      return (
        <EndpointLink
          key={section.key}
          endpoint={endpoint}
          active={endpoint === active}
          standalone
          onPick={closeList}
        />
      );
    }
    const open = openSections.includes(section.key);
    return (
      <div key={section.key}>
        <button
          type="button"
          aria-expanded={open}
          className={clsx(styles.section, active.sectionKey === section.key && styles.sectionActive)}
          onClick={() => setOpenSections(keys => (open ? keys.filter(k => k !== section.key) : [...keys, section.key]))}
        >
          <Chevron />
          <span>{section.label}</span>
          <span className={styles.count}>{section.endpoints.length}</span>
        </button>
        {open && (
          <div className={styles.sectionItems}>
            {section.endpoints.map(endpoint => (
              <EndpointLink key={endpoint.key} endpoint={endpoint} active={endpoint === active} onPick={closeList} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.listToggle}
        aria-expanded={listOpen}
        aria-controls="api-endpoints"
        onClick={() => setListOpen(open => !open)}
      >
        <Chevron />
        All endpoints
      </button>
      {listOpen && <div className={styles.backdrop} onClick={closeList} />}

      <div className={styles.columns}>
        <nav
          id="api-endpoints"
          ref={listRef}
          aria-label="API endpoints"
          className={clsx(styles.list, listOpen && styles.listOpen)}
        >
          {API_CATALOG.map(family => (
            <div key={family.id}>
              <p className={styles.family}>{family.label}</p>
              {/* Single endpoints first: one between two groups would read as part of the group above it. */}
              {family.sections.filter(s => s.endpoints.length === 1).map(renderSection)}
              {family.sections.filter(s => s.endpoints.length !== 1).map(renderSection)}
            </div>
          ))}
        </nav>

        <main ref={paneRef} className={styles.pane}>
          <EndpointView key={active.key} endpoint={active} />
        </main>
      </div>

      <div className={styles.footer}>
        <span>
          {active.keyScope ? (
            <>
              Replace <code>&lt;YOUR_API_KEY&gt;</code> with an API key carrying the <strong>{active.keyScope}</strong>{' '}
              scope.
            </>
          ) : (
            'No API key on live call control.'
          )}
          {active.keyScope && active.footnote && ` ${active.footnote}`}
        </span>
        <Link to="/agents/developer/api-keys/" target="_blank" rel="noopener noreferrer">
          API keys
        </Link>
        <Link to={active.guide} target="_blank" rel="noopener noreferrer">
          Full guide
        </Link>
      </div>
    </div>
  );
}
