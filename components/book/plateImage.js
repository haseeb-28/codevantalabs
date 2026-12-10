import { getImageProps } from 'next/image';
import { preload } from 'react-dom';

const sizes = '(min-width: 1024px) min(500px, calc(50vw - 4rem), calc(75svh - 8rem)), (min-width: 48rem) 638px, (min-width: 40rem) calc(100vw - 8rem), calc(100vw - 5rem)';

export function plateImage(project) {
  return { src: project.image, alt: `${project.title} screenshot`, fill: true, sizes, loading: 'lazy' };
}

export function preloadPlate(project) {
  if (!project?.image) return;
  const { props } = getImageProps(plateImage(project));
  preload(props.src, { as: 'image', imageSrcSet: props.srcSet, imageSizes: props.sizes });
}
