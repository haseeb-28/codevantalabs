'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import Icon from './Icon';
import AmbientOrb from './AmbientOrb';
import SectionHeading from './SectionHeading';
import { homepage } from '@/lib/content';
import { site } from '@/lib/site';
import { cardStagger, motionTokens, revealVariants, revealViewport, scaleRevealVariants } from '@/lib/motion';

const nodes = [
  [35, 202], [75, 75], [92, 301], [146, 138], [160, 242], [190, 42],
  [220, 336], [243, 105], [269, 191], [293, 274], [333, 45], [351, 134],
  [379, 228], [405, 319], [451, 62], [470, 155], [506, 250], [560, 118],
];
const edges = [
  [0, 1], [0, 4], [0, 2], [1, 3], [1, 5], [2, 4], [2, 6], [3, 4], [3, 7],
  [4, 8], [4, 9], [5, 7], [5, 10], [6, 9], [7, 8], [7, 11], [8, 9], [8, 11],
  [8, 12], [9, 12], [9, 13], [10, 11], [10, 14], [11, 15], [12, 13], [12, 15],
  [12, 16], [13, 16], [14, 15], [14, 17], [15, 16], [15, 17], [16, 17],
];
const selectedPulses = [4, 9, 18, 27];

export default function AiHighlight() {
  const { ai } = homepage;
  const reduce = usePrefersReducedMotion();
  const network = useRef(null);
  const [networkVisible, setNetworkVisible] = useState(false);

  useEffect(() => {
    if (!network.current || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setNetworkVisible(entry.isIntersecting));
    observer.observe(network.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="ai" tabIndex={-1} aria-labelledby="ai-title" className="tech-section relative isolate overflow-clip py-20 lg:py-28">
      <AmbientOrb className="right-0 top-0 h-80 w-full max-w-xl bg-[radial-gradient(closest-side,rgb(6_182_212/0.09),transparent)]" />
      <svg ref={network} aria-hidden="true" focusable="false" className="ai-network pointer-events-none absolute right-0 top-4 w-full max-w-3xl" viewBox="0 0 600 370" data-running={networkVisible && !reduce}>
        <g className="ai-network-edges">
          {edges.map(([a, b]) => <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} />)}
        </g>
        {nodes.map(([x, y], index) => <circle key={x} cx={x} cy={y} r={index === 8 || index === 12 ? 4 : 2.5} />)}
        {selectedPulses.map((edge, index) => {
          const [start, end] = edges[edge].map((node) => nodes[node]);
          return <circle key={edge} className="ai-network-pulse" cx={start[0]} cy={start[1]} r="3"
            style={{ '--pulse-x': `${end[0] - start[0]}px`, '--pulse-y': `${end[1] - start[1]}px`, '--pulse-index': index }} />;
        })}
      </svg>
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="ai-title" title={ai.title} eyebrow="AI & machine learning" stacked />
        <p className="mt-5 max-w-xl leading-relaxed text-slate-300">{ai.description}</p>
        <ul className="expand-card-row mt-10 grid md:grid-cols-3 lg:flex">
          {ai.offerings.map(({ icon, title, detail }, index) => (
            <motion.li key={title} className="glass-dark glass-hover rounded-2xl" data-motion-reveal
              variants={revealVariants} custom={{ delay: cardStagger(index) }}
              initial={reduce ? false : 'hidden'} whileInView="visible" viewport={revealViewport}>
              <div data-card-content className="p-6 sm:p-8">
                <motion.span className="inline-flex" data-motion-reveal variants={scaleRevealVariants} custom={{ delay: cardStagger(index) + motionTokens.stagger }}>
                  <Icon name={icon} className="h-8 w-8 text-cyan-300" />
                </motion.span>
                <h3 className="mt-6 font-display text-2xl font-semibold">{title}</h3>
                <p className="mt-3 leading-relaxed text-slate-300">{detail}</p>
              </div>
            </motion.li>
          ))}
        </ul>
        <a href={site.quote.href} className="btn btn-primary mt-8">{site.quote.label}</a>
      </div>
    </section>
  );
}
