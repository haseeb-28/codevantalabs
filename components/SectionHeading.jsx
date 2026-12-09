export default function SectionHeading({ id, title, children, as: Heading = 'h2' }) {
  return (
    <div className="mb-9 grid gap-5 lg:mb-12 lg:grid-cols-12 lg:items-end">
      <Heading id={id} className="section-title lg:col-span-7">
        {title}
      </Heading>
      {children ? <p className="section-description max-w-xl text-[1.05rem] leading-relaxed lg:col-span-5 lg:justify-self-end">{children}</p> : null}
    </div>
  );
}
