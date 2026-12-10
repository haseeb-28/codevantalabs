import { useState } from 'react';
import { projectHash } from './libraryNavigation';

const bookmarkKey = 'codevanta-project-bookmarks';

function readBookmarks() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(bookmarkKey) ?? '[]');
    return Array.isArray(saved) ? saved.filter((slug) => typeof slug === 'string') : [];
  } catch {
    return [];
  }
}

export function useBookBookmarks() {
  const [bookmarks, setBookmarks] = useState(readBookmarks);
  function toggle(slug) {
    const next = bookmarks.includes(slug) ? bookmarks.filter((item) => item !== slug) : [...bookmarks, slug];
    setBookmarks(next);
    try {
      window.localStorage.setItem(bookmarkKey, JSON.stringify(next));
    } catch {
      // Keep the bookmark usable for this visit if storage is unavailable.
    }
  }
  return { bookmarks, toggle };
}

export default function LibraryPageTools({ project, bookmarked, toggle }) {
  const [message, setMessage] = useState('');
  const [manualLink, setManualLink] = useState('');

  async function copy() {
    const url = new URL(window.location.href);
    url.hash = projectHash(project.slug);
    setMessage('');
    try {
      await navigator.clipboard.writeText(url.href);
      setManualLink('');
      setMessage('Link copied.');
    } catch {
      setManualLink(url.href);
      setMessage('Copy the link from the field below.');
    }
  }

  return (
    <div className="library-page-tools">
      <button type="button" className="book-case-link" onClick={copy}>Copy link to this page</button>
      <button type="button" className="book-case-link library-bookmark" aria-pressed={bookmarked}
        onClick={() => toggle(project.slug)}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor">
          <path d="M4 2h8v12l-4-3-4 3z" />
        </svg>
        Bookmark
      </button>
      <span role="status" className="library-copy-status">{message}</span>
      {manualLink && <input aria-label="Project link" readOnly value={manualLink} onFocus={(event) => event.currentTarget.select()} />}
    </div>
  );
}
