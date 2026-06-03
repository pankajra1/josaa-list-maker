import { useMemo, useState } from 'react';

const INSTITUTE_TYPES = ['ALL', 'IIT', 'NIT', 'IIIT', 'GFTI'];

export default function FullListPanel({ options }) {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return options.filter((opt) => {
      if (typeFilter !== 'ALL' && opt.type !== typeFilter) return false;
      if (!q) return true;
      return (
        opt.institute.toLowerCase().includes(q) ||
        opt.program.toLowerCase().includes(q)
      );
    });
  }, [options, typeFilter, search]);

  const counts = useMemo(() => {
    const byType = { IIT: 0, NIT: 0, IIIT: 0, GFTI: 0 };
    options.forEach((o) => {
      byType[o.type] = (byType[o.type] || 0) + 1;
    });
    return byType;
  }, [options]);

  return (
    <div className="info-panel full-list-panel">
      <div className="full-list-header">
        <div>
          <h2>Full List</h2>
          <p className="full-list-stats">
            {options.length} total choices — IIT: {counts.IIT}, NIT: {counts.NIT}, IIIT:{' '}
            {counts.IIIT}, GFTI: {counts.GFTI}
          </p>
        </div>
        <div className="full-list-controls">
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
      </div>

      <div className="full-list-table-wrap">
        <table className="full-list-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Type</th>
              <th>Institute</th>
              <th>Program</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-cell">
                  No matches found.
                </td>
              </tr>
            ) : (
              filtered.map((opt, i) => (
                <tr key={opt.id}>
                  <td>{i + 1}</td>
                  <td>
                    <span className={`type-badge type-${opt.type}`}>{opt.type}</span>
                  </td>
                  <td>{opt.institute}</td>
                  <td>{opt.program}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="full-list-footer">{filtered.length} shown</p>
    </div>
  );
}
