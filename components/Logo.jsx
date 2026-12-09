import Image from 'next/image';

export default function Logo({ href = '#top', size = 40, dark = false }) {
  return (
    <a href={href} className="group flex items-center gap-2.5 rounded-lg" aria-label="CodeVanta Labs, back to top">
      <Image
        src="/logo-emblem.webp"
        alt=""
        width={Math.round(size * 1.21)}
        height={size}
        priority
        className="transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 shrink-0"
      />
      <span className={`font-display text-sm font-semibold tracking-wide sm:text-lg ${dark ? 'text-white' : 'text-ink'}`}>
        CodeVanta <span className={dark ? 'font-medium text-slate-300' : 'font-medium text-steel'}>Labs</span>
      </span>
    </a>
  );
}
