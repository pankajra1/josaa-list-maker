import { useMemo, useRef } from 'react';
import rawData from './data/josaa-options.json';
import { exportPriorityListPdf } from './utils/exportPdf';
import { exportBackupBlob, parseBackupFile } from './utils/storage';
import { usePersistedAppState } from './hooks/usePersistedAppState';
import InstructionsPanel from './components/InstructionsPanel';
import FullListPanel from './components/FullListPanel';

const INSTITUTE_TYPES = ['ALL', 'IIT', 'NIT', 'IIIT', 'GFTI'];
const TABS = [
  { id: 'maker', label: 'List Maker' },
  { id: 'instructions', label: 'Instructions' },
  { id: 'full-list', label: 'Full List' },
];

function formatSavedTime(timestamp) {
  if (!timestamp) return null;
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export default function App() {
  const importInputRef = useRef(null);
  const {
    activeTab,
    setActiveTab,
    typeFilter,
    setTypeFilter,
    search,
    setSearch,
    priorityList,
    setPriorityList,
    lastSavedAt,
    restoreFromBackup,
    clearAll,
    getBackupState,
  } = usePersistedAppState(rawData.options);

  const selectedIds = useMemo(
    () => new Set(priorityList.map((item) => item.id)),
    [priorityList]
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rawData.options.filter((opt) => {
      if (typeFilter !== 'ALL' && opt.type !== typeFilter) return false;
      if (!q) return true;
      return (
        opt.institute.toLowerCase().includes(q) ||
        opt.program.toLowerCase().includes(q)
      );
    });
  }, [typeFilter, search]);

  const addToPriority = (option) => {
    if (selectedIds.has(option.id)) return;
    setPriorityList((prev) => [...prev, option]);
  };

  const removeFromPriority = (id) => {
    setPriorityList((prev) => prev.filter((item) => item.id !== id));
  };

  const moveItem = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= priorityList.length) return;
    setPriorityList((prev) => {
      const next = [...prev];
      [next[index], next[newIndex]] = [next[newIndex], next[index]];
      return next;
    });
  };

  const handleExportPdf = () => {
    exportPriorityListPdf(priorityList);
  };

  const handleExportBackup = () => {
    const blob = exportBackupBlob(getBackupState());
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `josaa-priority-list-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      restoreFromBackup(parseBackupFile(text));
    } catch {
      window.alert('Could not read that backup file. Choose a JSON file exported from this app.');
    }
  };

  const handleClearList = () => {
    if (priorityList.length === 0) return;
    if (
      window.confirm(
        'Clear your entire priority list? This cannot be undone unless you have a backup file.'
      )
    ) {
      clearAll();
    }
  };

  const savedLabel = formatSavedTime(lastSavedAt);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-text">
          <h1>JoSAA Priority List Maker (for Rishi)</h1>
          <p>
            Search and filter choices on the left, build your ordered priority list on the right.
          </p>
        </div>
        <nav className="header-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`header-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {activeTab === 'maker' && (
        <>
          <div className="panels">
            <section className="panel">
              <div className="panel-header">
                <h2>
                  Available Choices{' '}
                  <span className="count">({filteredOptions.length} shown)</span>
                </h2>
                <div className="filters">
                  {INSTITUTE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`filter-btn ${typeFilter === type ? 'active' : ''}`}
                      onClick={() => setTypeFilter(type)}
                    >
                      {type === 'ALL' ? 'All' : type + 's'}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  className="search-input"
                  placeholder="Search institute or program..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="list">
                {filteredOptions.length === 0 ? (
                  <p className="empty-state">No matches found. Try a different filter or search.</p>
                ) : (
                  filteredOptions.map((opt) => (
                    <div
                      key={opt.id}
                      className={`list-item ${selectedIds.has(opt.id) ? 'selected' : ''}`}
                      onClick={() => addToPriority(opt)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && addToPriority(opt)}
                    >
                      <span className={`type-badge type-${opt.type}`}>{opt.type}</span>
                      <div className="content">
                        <div className="institute">{opt.institute}</div>
                        <div className="program">{opt.program}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>
                  Your Priority List{' '}
                  <span className="count">({priorityList.length} selected)</span>
                </h2>
              </div>
              <div className="list">
                {priorityList.length === 0 ? (
                  <p className="empty-state">
                    Click items on the left to add them here. Use the arrows to reorder.
                  </p>
                ) : (
                  priorityList.map((item, index) => (
                    <div key={item.id} className="priority-item">
                      <span className="rank">{index + 1}</span>
                      <span className={`type-badge type-${item.type}`}>{item.type}</span>
                      <div className="content">
                        <div className="institute">{item.institute}</div>
                        <div className="program">{item.program}</div>
                      </div>
                      <div className="actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Move up"
                          disabled={index === 0}
                          onClick={() => moveItem(index, -1)}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Move down"
                          disabled={index === priorityList.length - 1}
                          onClick={() => moveItem(index, 1)}
                        >
                          ▼
                        </button>
                        <button
                          type="button"
                          className="icon-btn remove"
                          title="Remove"
                          onClick={() => removeFromPriority(item.id)}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          <footer className="app-footer">
            <div className="footer-actions">
              <button
                type="button"
                className="pdf-btn"
                disabled={priorityList.length === 0}
                onClick={handleExportPdf}
              >
                Save as PDF
              </button>
              <button type="button" className="secondary-btn" onClick={handleExportBackup}>
                Export backup
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => importInputRef.current?.click()}
              >
                Import backup
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={handleImportBackup}
              />
              <button
                type="button"
                className="secondary-btn danger"
                disabled={priorityList.length === 0}
                onClick={handleClearList}
              >
                Clear list
              </button>
            </div>
            <span className="footer-note">
              {priorityList.length > 0
                ? `${priorityList.length} choice${priorityList.length === 1 ? '' : 's'} in your list`
                : 'Add choices to enable PDF export'}
              {savedLabel ? ` · Auto-saved ${savedLabel}` : ' · Your list is saved in this browser'}
            </span>
          </footer>
        </>
      )}

      {activeTab === 'instructions' && <InstructionsPanel />}
      {activeTab === 'full-list' && <FullListPanel options={rawData.options} />}
    </div>
  );
}
