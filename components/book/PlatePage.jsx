import Image from 'next/image';
import * as m from 'motion/react-m';
import ProjectPreview from '../ProjectPreview';
import { folio } from './bookMath';
import { plateImage } from './plateImage';

export default function PlatePage({ project, index, folioScale }) {
  const caption = project.caption ?? (!project.image && project.preview ? 'Sample data' : null);
  const image = project.image ? plateImage(project) : null;

  return (
    <div className="book-paper book-plate-page" aria-labelledby={`featured-title-${project.id}`}>
      {(project.image || project.preview) && (
        <figure className="book-plate">
          {image ? (
            <div className="book-plate-image relative aspect-[16/10] overflow-hidden">
              <Image {...image} alt={image.alt} className="object-contain" />
            </div>
          ) : <ProjectPreview project={project} flat className="book-plate-image" />}
          <figcaption>FIG. {folio(index + 1)}{caption && ` · ${caption}`}</figcaption>
        </figure>
      )}
      <m.span className="book-folio" aria-hidden="true" style={folioScale ? { scale: folioScale } : undefined}>
        {folio(index * 2 + 3)}
      </m.span>
    </div>
  );
}
