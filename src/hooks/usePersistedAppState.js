import { useEffect, useMemo, useRef, useState } from 'react';
import {
  clearAppState,
  hydratePriorityList,
  loadAppState,
  saveAppState,
} from '../utils/storage';

export function usePersistedAppState(options) {
  const optionsById = useMemo(
    () => new Map(options.map((opt) => [opt.id, opt])),
    [options]
  );

  const [activeTab, setActiveTab] = useState('maker');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [priorityList, setPriorityList] = useState([]);
  const [storageReady, setStorageReady] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const skipNextSave = useRef(true);

  useEffect(() => {
    const saved = loadAppState();
    if (saved) {
      setActiveTab(saved.activeTab ?? 'maker');
      setTypeFilter(saved.typeFilter ?? 'ALL');
      setSearch(saved.search ?? '');
      setPriorityList(hydratePriorityList(saved.priorityIds, optionsById));
      if (saved.updatedAt) setLastSavedAt(saved.updatedAt);
    }
    setStorageReady(true);
  }, [optionsById]);

  useEffect(() => {
    if (!storageReady) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    const ok = saveAppState({
      priorityIds: priorityList.map((item) => item.id),
      activeTab,
      typeFilter,
      search,
    });
    if (ok) setLastSavedAt(Date.now());
  }, [priorityList, activeTab, typeFilter, search, storageReady]);

  const restoreFromBackup = (backup) => {
    setActiveTab(backup.activeTab ?? 'maker');
    setTypeFilter(backup.typeFilter ?? 'ALL');
    setSearch(backup.search ?? '');
    setPriorityList(hydratePriorityList(backup.priorityIds, optionsById));
    skipNextSave.current = false;
  };

  const clearAll = () => {
    clearAppState();
    setPriorityList([]);
    setSearch('');
    setTypeFilter('ALL');
    setActiveTab('maker');
    setLastSavedAt(null);
    skipNextSave.current = false;
  };

  const getBackupState = () => ({
    priorityIds: priorityList.map((item) => item.id),
    activeTab,
    typeFilter,
    search,
  });

  return {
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
  };
}
