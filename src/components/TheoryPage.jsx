import { useState, useEffect, useRef } from 'react';
import { THEORY_TOPICS } from './theoryContent';
import './TheoryPage.css';

// ─── Content block renderers ─────────────────────────────────────────────────

function Paragraph({ text }) {
  return <p className="tp-paragraph">{text}</p>;
}

function Heading({ text }) {
  return <h3 className="tp-heading">{text}</h3>;
}

function Subheading({ text }) {
  return <h4 className="tp-subheading">{text}</h4>;
}

function BulletList({ items }) {
  return (
    <ul className="tp-list">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
}

function NumberedList({ items }) {
  return (
    <ol className="tp-list tp-list--numbered">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ol>
  );
}

function CodeBlock({ text }) {
  return (
    <div className="tp-code-wrap">
      <pre className="tp-code"><code>{text}</code></pre>
    </div>
  );
}

function Table({ headers, rows }) {
  return (
    <div className="tp-table-wrap">
      <table className="tp-table">
        <thead>
          <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BadgeRow({ items }) {
  return (
    <div className="tp-badges">
      {items.map((b) => (
        <span key={b.label} className="tp-badge" style={{ background: `${b.color}22`, borderColor: `${b.color}66`, color: b.color }}>
          {b.label}
        </span>
      ))}
    </div>
  );
}

function Callout({ variant, text }) {
  const icons = { info: 'ℹ️', warn: '⚠️', tip: '💡' };
  return (
    <div className={`tp-callout tp-callout--${variant}`}>
      <span className="tp-callout__icon">{icons[variant] || 'ℹ️'}</span>
      <span>{text}</span>
    </div>
  );
}

function Steps({ items }) {
  return (
    <div className="tp-steps">
      {items.map((s) => (
        <div key={s.step} className="tp-step">
          <div className="tp-step__num">{s.step}</div>
          <div className="tp-step__body">
            <div className="tp-step__title">{s.title}</div>
            <div className="tp-step__desc">{s.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Compare({ left, right }) {
  return (
    <div className="tp-compare">
      <div className="tp-compare__col">
        <div className="tp-compare__title">{left.title}</div>
        <ul>{left.items.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>
      <div className="tp-compare__divider" />
      <div className="tp-compare__col">
        <div className="tp-compare__title">{right.title}</div>
        <ul>{right.items.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>
    </div>
  );
}

function KeyVal({ items }) {
  return (
    <div className="tp-keyval">
      {items.map((kv) => (
        <div key={kv.key} className="tp-keyval__row">
          <span className="tp-keyval__key">{kv.key}</span>
          <span className="tp-keyval__val">{kv.value}</span>
        </div>
      ))}
    </div>
  );
}

function renderBlock(block, idx) {
  switch (block.type) {
    case 'paragraph':   return <Paragraph key={idx} text={block.text} />;
    case 'heading':     return <Heading key={idx} text={block.text} />;
    case 'subheading':  return <Subheading key={idx} text={block.text} />;
    case 'list':        return <BulletList key={idx} items={block.items} />;
    case 'numbered':    return <NumberedList key={idx} items={block.items} />;
    case 'code':        return <CodeBlock key={idx} text={block.text} />;
    case 'table':       return <Table key={idx} headers={block.headers} rows={block.rows} />;
    case 'badge-row':   return <BadgeRow key={idx} items={block.items} />;
    case 'callout':     return <Callout key={idx} variant={block.variant} text={block.text} />;
    case 'steps':       return <Steps key={idx} items={block.items} />;
    case 'compare':     return <Compare key={idx} left={block.left} right={block.right} />;
    case 'keyval':      return <KeyVal key={idx} items={block.items} />;
    case 'divider':     return <hr key={idx} className="tp-divider" />;
    default:            return null;
  }
}

// ─── Main TheoryPage component ───────────────────────────────────────────────

export default function TheoryPage({ topicId, initialSectionId, onClose }) {
  const topic = THEORY_TOPICS.find((t) => t.id === topicId);
  const [activeSectionId, setActiveSectionId] = useState(
    initialSectionId && topic?.sections.find((s) => s.id === initialSectionId)
      ? initialSectionId
      : topic?.sections[0]?.id
  );
  const contentRef = useRef(null);

  useEffect(() => {
    if (!topic) return;
    const target = initialSectionId && topic.sections.find((s) => s.id === initialSectionId)
      ? initialSectionId
      : topic.sections[0].id;
    setActiveSectionId(target);
  }, [topicId, topic, initialSectionId]);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [activeSectionId]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!topic) return null;

  const activeSection = topic.sections.find((s) => s.id === activeSectionId);

  const currentIdx = topic.sections.findIndex((s) => s.id === activeSectionId);
  const prevSection = topic.sections[currentIdx - 1];
  const nextSection = topic.sections[currentIdx + 1];

  return (
    <div className="tp-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="tp-panel" style={{ '--topic-color': topic.color }}>

        {/* ── Top bar ── */}
        <div className="tp-topbar">
          <div className="tp-topbar__left">
            <span className="tp-topbar__icon">{topic.icon}</span>
            <div>
              <div className="tp-topbar__title">{topic.title}</div>
              <div className="tp-topbar__tag">{topic.tag}</div>
            </div>
          </div>
          <button className="tp-close" onClick={onClose} title="Close (Esc)">✕</button>
        </div>

        <div className="tp-body">
          {/* ── Section nav (left) ── */}
          <nav className="tp-nav">
            <div className="tp-nav__label">Sections</div>
            {topic.sections.map((sec) => (
              <button
                key={sec.id}
                className={`tp-nav__item ${sec.id === activeSectionId ? 'tp-nav__item--active' : ''}`}
                onClick={() => setActiveSectionId(sec.id)}
              >
                <span className="tp-nav__item-icon">{sec.icon}</span>
                <span>{sec.title}</span>
              </button>
            ))}

            {/* Quick jump to other topics */}
            <div className="tp-nav__label" style={{ marginTop: '24px' }}>Other Topics</div>
            {THEORY_TOPICS.filter((t) => t.id !== topicId).map((t) => (
              <button
                key={t.id}
                className="tp-nav__item tp-nav__item--other"
                onClick={() => {/* handled via prop change — need parent re-render */
                  // We'll use a custom event via window to notify App
                  window.dispatchEvent(new CustomEvent('theory-navigate', { detail: t.id }));
                }}
              >
                <span className="tp-nav__item-icon">{t.icon}</span>
                <span>{t.title}</span>
              </button>
            ))}
          </nav>

          {/* ── Content (right) ── */}
          <div className="tp-content" ref={contentRef}>
            {activeSection && (
              <>
                <div className="tp-content__header">
                  <span className="tp-content__icon">{activeSection.icon}</span>
                  <h2 className="tp-content__title">{activeSection.title}</h2>
                </div>
                <div className="tp-content__blocks">
                  {activeSection.content.map((block, i) => renderBlock(block, i))}
                </div>

                {/* Prev / Next navigation */}
                <div className="tp-footer-nav">
                  {prevSection ? (
                    <button className="tp-footer-nav__btn" onClick={() => setActiveSectionId(prevSection.id)}>
                      ← {prevSection.title}
                    </button>
                  ) : <div />}
                  {nextSection ? (
                    <button className="tp-footer-nav__btn tp-footer-nav__btn--next" onClick={() => setActiveSectionId(nextSection.id)}>
                      {nextSection.title} →
                    </button>
                  ) : <div />}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
