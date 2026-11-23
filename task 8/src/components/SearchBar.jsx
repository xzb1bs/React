import { useEffect, useState } from 'react';

function SearchBar({ value, onChange }) {
  const [draftState, setDraftState] = useState({ value, draft: value });
  const draft = draftState.value === value ? draftState.draft : value;

  useEffect(() => {
    if (draft === value) return undefined;
    const timer = window.setTimeout(() => onChange(draft), 300);
    return () => window.clearTimeout(timer);
  }, [draft, onChange, value]);

  return (
    <label className="search-control">
      Search
      <div className="search-input-wrap">
        <input
          type="search"
          value={draft}
          onChange={(event) => setDraftState({ value, draft: event.target.value })}
          placeholder="Name, genre, description…"
        />
      </div>
    </label>
  );
}

export default SearchBar;
