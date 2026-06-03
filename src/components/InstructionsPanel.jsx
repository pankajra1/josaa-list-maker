export default function InstructionsPanel() {
  return (
    <div className="info-panel">
      <h2>How to Use</h2>
      <ol className="instructions-list">
        <li>
          <strong>Browse choices</strong> — Use the left panel to search by institute or program name.
          Filter by institute type: IITs, NITs, IIITs, or GFTIs.
        </li>
        <li>
          <strong>Add to your list</strong> — Click any choice on the left to add it to your priority list
          on the right. Already-selected items appear faded and cannot be added again.
        </li>
        <li>
          <strong>Set priority order</strong> — Use the ▲ and ▼ buttons to move choices up or down.
          Rank 1 is your highest preference.
        </li>
        <li>
          <strong>Remove choices</strong> — Click ✕ on any item in your priority list to remove it.
        </li>
        <li>
          <strong>Auto-save</strong> — Your priority list, filters, and search are saved automatically
          in this browser. Reloading the page or switching tabs will not erase your work.
        </li>
        <li>
          <strong>Export</strong> — Click <em>Save as PDF</em> for a printable list, or <em>Export backup</em>{' '}
          for a JSON file you can import later on any device.
        </li>
        <li>
          <strong>Full List tab</strong> — View every available institute–program combination in one
          searchable table.
        </li>
      </ol>
      <div className="instructions-note">
        <p>
          This tool helps you plan your JoSAA choice filling order. Always verify your final list on
          the official JoSAA portal before submission.
        </p>
      </div>
    </div>
  );
}
