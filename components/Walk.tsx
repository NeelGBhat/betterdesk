/** Steps, one under the other, with what they belong to beside them where there is room. The line over each step is drawn as it comes up the page. */
export function Walk({ children, title, lead, foot, start = 1 }: { children: React.ReactNode; title?: React.ReactNode; lead?: React.ReactNode; foot?: React.ReactNode; start?: number }) {
  const steps = <ol className="walk" start={start} style={start > 1 ? ({ "--from": start - 1 } as React.CSSProperties) : undefined}>{children}</ol>;
  if (!title) return steps;
  return (
    <div className="beside">
      <div className="beside-head">{title}{lead && <p className="lead mt-4">{lead}</p>}{foot && <div className="mt-4">{foot}</div>}</div>
      {steps}
    </div>
  );
}
