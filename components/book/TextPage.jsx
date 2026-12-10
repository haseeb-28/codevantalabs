import * as m from 'motion/react-m';
import { projectGroups, techKinds } from '@/lib/content';
import { folio } from './bookMath';

export default function TextPage({ project, index, onOpen, enhanced, revealStyle, folioScale, titleId, ready = true, children }) {
  const category = projectGroups.find(({ id }) => id === project.groups[0])?.label ?? project.category;
  const kind = project.flagship ? 'Flagship' : project.kind === 'client' ? 'Client project' : 'Product';
  const summary = project.summary?.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? project.summary;

  return (
    <article className="book-paper book-text-page" aria-labelledby={titleId}>
      <div
        className="book-page-body"
        tabIndex={enhanced ? 0 : undefined}
        onWheel={(event) => {
          const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
          // Let overflowing text scroll natively before Lenis handles the next page turn.
          if (event.deltaY < 0 ? scrollTop > 0 : scrollTop + clientHeight < scrollHeight - 1) {
            event.stopPropagation();
          }
        }}
      >
        <div className="book-page-meta">
          <p>Nº {folio(index + 1)}{category && ` · ${category}`}</p>
          <span className="book-kind">{kind}</span>
        </div>
        <h3 id={titleId} className="book-title">{project.title}</h3>
        <m.div className="book-text-flow" style={revealStyle} inert={!ready}>
          {summary && <p className="book-summary" title={summary}>{summary}</p>}
          <hr className="book-rule" />
          {project.summary && <p className="book-description">{project.summary}</p>}
          {project.built?.length > 0 && (
            <ul className="book-points">
              {project.built.map((point) => <li key={point}>{point}</li>)}
            </ul>
          )}
          {project.stack?.length > 0 && (
            <>
              <h4 className="book-stack-title">Built with</h4>
              <dl className="book-stack">
              {project.stack.map((technology, index) => (
                <div key={technology} style={{ '--book-ink-order': index }}>
                    <dt>{technology}</dt>
                    {Object.hasOwn(techKinds, technology) && <dd>{techKinds[technology]}</dd>}
                  </div>
                ))}
              </dl>
            </>
          )}
          <button type="button" className="book-case-link" aria-haspopup="dialog" onClick={(event) => onOpen(project.id, event.currentTarget)}>
            View case study<span className="sr-only"> for {project.title}</span>
          </button>
          {children}
        </m.div>
      </div>
      <m.span className="book-folio" aria-hidden="true" style={folioScale ? { scale: folioScale } : undefined}>
        {folio(index * 2 + 2)}
      </m.span>
    </article>
  );
}
