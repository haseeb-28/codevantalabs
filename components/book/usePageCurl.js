import { useEffect } from 'react';
import { bookMotion } from '@/lib/bookMotion';

const { start, end, strips, bend } = bookMotion.curl;

function showCurl(leaf, front, back) {
  leaf.append(front.face, back.face);
  leaf.dataset.curlActive = 'true';
}

function hideCurl(leaf) {
  delete leaf.dataset.curlActive;
}

function copyArtwork(node, liveStyles) {
  if (node instanceof HTMLImageElement || node instanceof HTMLCanvasElement) {
    // Reuse the already decoded original. No new image elements, requests or decode calls.
    const copy = document.createElement('canvas');
    const width = node.clientWidth;
    const height = node.clientHeight;
    copy.width = Math.max(1, width);
    copy.height = Math.max(1, height);
    copy.className = node.className;
    copy.style.cssText = node.style.cssText;
    copy.style.width = `${width}px`;
    copy.style.height = `${height}px`;
    if (width && height) {
      const context = copy.getContext('2d');
      const naturalWidth = node.naturalWidth || node.width;
      const naturalHeight = node.naturalHeight || node.height;
      if (getComputedStyle(node).objectFit === 'contain' && naturalWidth && naturalHeight) {
        const scale = Math.min(width / naturalWidth, height / naturalHeight);
        const w = naturalWidth * scale;
        const h = naturalHeight * scale;
        context.drawImage(node, (width - w) / 2, (height - h) / 2, w, h);
      } else {
        context.drawImage(node, 0, 0, width, height);
      }
    }
    return copy;
  }
  const copy = node.cloneNode(false);
  if (copy instanceof Element) copy.removeAttribute('id');
  if (node instanceof HTMLElement && node.matches('.book-text-flow, .book-cover-lining')) liveStyles.push([node, copy]);
  for (const child of node.childNodes) copy.append(copyArtwork(child, liveStyles));
  return copy;
}

function makeFace(source, flipped) {
  const face = document.createElement('div');
  face.className = `book-curl-face ${flipped ? 'book-curl-reverse' : ''}`;
  face.inert = true;
  face.setAttribute('aria-hidden', 'true');
  const width = source.clientWidth;
  const height = source.clientHeight;
  if (!width || !height || [...source.querySelectorAll('img')].some((img) => !img.complete || !img.naturalWidth)) return null;
  const slice = width / strips;
  const hinges = [];
  const liveStyles = [];
  let parent = face;
  for (let index = 0; index < strips; index++) {
    const hinge = document.createElement('div');
    hinge.className = 'book-curl-hinge';
    hinge.style.width = `${slice}px`;
    const clip = document.createElement('div');
    clip.className = 'book-curl-clip';
    const artwork = document.createElement('div');
    artwork.className = 'book-curl-art';
    artwork.style.cssText = `width:${width}px;height:${height}px;left:${-index * slice}px`;
    for (const child of source.children) {
      if (!child.classList.contains('book-leaf-lighting')) artwork.append(copyArtwork(child, liveStyles));
    }
    clip.append(artwork);
    hinge.append(clip);
    parent.append(hinge);
    hinges.push(hinge);
    parent = hinge;
  }
  return { face, hinges, liveStyles };
}

export function usePageCurl(root, progress, enabled) {
  useEffect(() => {
    if (!enabled) return;
    const leaf = root.current;
    const sourceFront = leaf.querySelector(':scope > .book-front');
    const sourceBack = leaf.querySelector(':scope > .book-back');
    if (!sourceFront || !sourceBack) return;
    let front;
    let back;
    let tried = false;
    function reset() {
      hideCurl(leaf);
      front?.face.remove();
      back?.face.remove();
      front = back = undefined;
      tried = false;
    }
    function update(t) {
      if (t <= start || t >= end) {
        if (tried) reset();
        return;
      }
      if (!tried) {
        tried = true;
        try {
          front = makeFace(sourceFront, false);
          back = makeFace(sourceBack, true);
        } catch {
          return;
        }
        if (!front || !back) return;
        showCurl(leaf, front, back);
      }
      if (!front || !back) return;
      const angle = Math.sin(t * Math.PI) * bend / strips;
      front.hinges.forEach((hinge) => { hinge.style.transform = `rotateY(${angle}deg)`; });
      back.hinges.forEach((hinge) => { hinge.style.transform = `rotateY(${-angle}deg)`; });
      back.liveStyles.forEach(([source, copy]) => {
        copy.style.opacity = source.style.opacity;
        copy.style.transform = source.style.transform;
      });
    }
    const stop = progress.on('change', update);
    update(progress.get());
    return () => { stop(); reset(); };
  }, [enabled, progress, root]);
}
