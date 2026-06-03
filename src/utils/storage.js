const STORAGE_KEY = 'josaa-list-maker-state';
const VERSION = 1;

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data?.version !== VERSION) return null;
    return data;
  } catch {
    return null;
  }
}

export function saveAppState({ priorityIds, activeTab, typeFilter, search }) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: VERSION,
        priorityIds,
        activeTab,
        typeFilter,
        search,
        updatedAt: Date.now(),
      })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearAppState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function hydratePriorityList(priorityIds, optionsById) {
  if (!Array.isArray(priorityIds)) return [];
  return priorityIds.map((id) => optionsById.get(id)).filter(Boolean);
}

export function exportBackupBlob(state) {
  const payload = {
    version: VERSION,
    exportedAt: new Date().toISOString(),
    priorityIds: state.priorityIds,
    activeTab: state.activeTab,
    typeFilter: state.typeFilter,
    search: state.search,
  };
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
}

export function parseBackupFile(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object') throw new Error('Invalid backup file');
  if (!Array.isArray(data.priorityIds)) throw new Error('Backup must include a priority list');
  return {
    priorityIds: data.priorityIds,
    activeTab: data.activeTab ?? 'maker',
    typeFilter: data.typeFilter ?? 'ALL',
    search: data.search ?? '',
  };
}
