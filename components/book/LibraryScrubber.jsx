import { useRef, useState } from 'react';
import { progressForSlider } from './libraryNavigation';

const offsets = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };

export default function LibraryScrubber({ pages, current, descriptions, go, scrubRef }) {
  const [draft, setDraft] = useState(null);
  const pointer = useRef(null);
  const value = draft ?? current;
  const last = pages.length - 1;

  function finish(event) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    setDraft(null);
    go(Math.round(event.currentTarget.valueAsNumber), false);
  }

  return (
    <div className="library-scrubber">
      <div className="library-scrubber-dots">
        {pages.map(({ id, project, label }, index) => (
          <button type="button" key={project ? `project-${id}` : id} className="library-scrubber-dot"
            data-kind={project ? 'project' : 'chapter'} aria-label={descriptions[index]}
            aria-current={index === current ? 'page' : undefined} onClick={() => go(index, false)}>
            <span className="library-tooltip" aria-hidden="true">{project?.title ?? label}</span>
          </button>
        ))}
      </div>
      <div className="library-range-track">
        <span className="library-tooltip" aria-hidden="true"
          style={{ left: `${Math.min(88, Math.max(12, value / last * 100))}%` }}>
          {pages[Math.round(value)].project?.title ?? pages[Math.round(value)].label}
        </span>
        <input
          type="range"
          className="library-scrubber-range"
          aria-label="Book pages"
          aria-valuetext={descriptions[Math.round(value)]}
          min={0}
          max={last}
          step="any"
          value={value}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            pointer.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={finish}
          onPointerCancel={finish}
          onLostPointerCapture={finish}
          onChange={(event) => {
            const next = event.currentTarget.valueAsNumber;
            if (pointer.current == null) {
              go(Math.round(next), false);
              return;
            }
            setDraft(next);
            scrubRef.current?.(progressForSlider(next, pages.length));
          }}
          onKeyDown={(event) => {
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? last : current + offsets[event.key];
            if (!Number.isFinite(next)) return;
            event.preventDefault();
            go(Math.max(0, Math.min(last, next)), false);
          }}
        />
      </div>
    </div>
  );
}
