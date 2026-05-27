import { useState } from 'react';
import { THEORY_TOPICS } from './theoryContent';
import './SidebarMenu.css';

const CATEGORIES = [
  { label: 'Core Architecture', ids: ['components', 'onboarding'] },
  { label: 'Protocols', ids: ['dtls-tls', 'omp', 'ntp'] },
  { label: 'Security & Policy', ids: ['firewall', 'policy'] },
  { label: 'Routing', ids: ['vpns'] },
];

export default function SidebarMenu({ onSelectTopic }) {
  const [expanded, setExpanded] = useState(false);

  const topicById = Object.fromEntries(THEORY_TOPICS.map((t) => [t.id, t]));

  return (
    <aside className={`sidebar ${expanded ? 'sidebar--expanded' : ''}`}>
      {/* Toggle button */}
      <button
        className="sidebar__toggle"
        onClick={() => setExpanded((v) => !v)}
        title={expanded ? 'Collapse' : 'Open SD-WAN Theory Guide'}
      >
        <span className="sidebar__toggle-icon">{expanded ? '✕' : '📚'}</span>
        {!expanded && <span className="sidebar__toggle-label">Theory</span>}
      </button>

      {/* Expanded panel */}
      {expanded && (
        <div className="sidebar__panel">
          <div className="sidebar__header">
            <span className="sidebar__header-icon">📚</span>
            <div>
              <div className="sidebar__header-title">SD-WAN Theory Guide</div>
              <div className="sidebar__header-sub">Click a topic to open</div>
            </div>
          </div>

          <div className="sidebar__topics">
            {CATEGORIES.map((cat) => (
              <div key={cat.label} className="sidebar__category">
                <div className="sidebar__cat-label">{cat.label}</div>
                {cat.ids.map((id) => {
                  const topic = topicById[id];
                  if (!topic) return null;
                  return (
                    <button
                      key={id}
                      className="sidebar__topic-item"
                      style={{ '--t-color': topic.color }}
                      onClick={() => {
                        setExpanded(false);
                        onSelectTopic(id);
                      }}
                    >
                      <span className="sidebar__topic-icon">{topic.icon}</span>
                      <div className="sidebar__topic-text">
                        <div className="sidebar__topic-title">{topic.title}</div>
                        <div className="sidebar__topic-desc">{topic.description}</div>
                      </div>
                      <span className="sidebar__topic-arrow">›</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="sidebar__footer">
            <div className="sidebar__footer-line" />
            <div className="sidebar__footer-text">
              {THEORY_TOPICS.length} topics · {THEORY_TOPICS.reduce((a, t) => a + t.sections.length, 0)} sections
            </div>
          </div>
        </div>
      )}

      {/* Collapsed: icon list for quick access */}
      {!expanded && (
        <div className="sidebar__icons">
          {THEORY_TOPICS.map((topic) => (
            <button
              key={topic.id}
              className="sidebar__icon-btn"
              title={topic.title}
              style={{ '--t-color': topic.color }}
              onClick={() => {
                onSelectTopic(topic.id);
              }}
            >
              {topic.icon}
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
