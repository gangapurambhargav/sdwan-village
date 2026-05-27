import { useState, useEffect } from 'react';
import SDWANMap from './components/SDWANMap';
import SidebarMenu from './components/SidebarMenu';
import TheoryPage from './components/TheoryPage';
import './App.css';

const NODE_THEORY_MAP = {
  vmanage:    { topicId: 'components', sectionId: 'vmanage'        },
  vsmart:     { topicId: 'components', sectionId: 'vsmart'         },
  vbond:      { topicId: 'components', sectionId: 'vbond'          },
  branch1:    { topicId: 'components', sectionId: 'wanedge'        },
  branch2:    { topicId: 'components', sectionId: 'wanedge'        },
  datacenter: { topicId: 'components', sectionId: 'wanedge'        },
  firewall:   { topicId: 'firewall',   sectionId: 'zbfw'           },
  policy:     { topicId: 'policy',     sectionId: 'control-policy' },
};

export default function App() {
  const [theoryState, setTheoryState] = useState(null); // { topicId, sectionId }

  // Handle cross-component navigation from TheoryPage "Other Topics" buttons
  useEffect(() => {
    const handler = (e) => setTheoryState({ topicId: e.detail, sectionId: null });
    window.addEventListener('theory-navigate', handler);
    return () => window.removeEventListener('theory-navigate', handler);
  }, []);

  function handleNodeClick(nodeId) {
    const mapping = NODE_THEORY_MAP[nodeId];
    if (mapping) setTheoryState(mapping);
  }

  function handleSidebarTopic(topicId) {
    setTheoryState({ topicId, sectionId: null });
  }

  return (
    <div className="app-shell">
      <SidebarMenu onSelectTopic={handleSidebarTopic} />
      <SDWANMap onNodeClick={handleNodeClick} />
      {theoryState && (
        <TheoryPage
          topicId={theoryState.topicId}
          initialSectionId={theoryState.sectionId}
          onClose={() => setTheoryState(null)}
        />
      )}
    </div>
  );
}
