/**
 * Seed titles use "Main · detail" (e.g. "Universal Studios · gates 8:00").
 * In display type the detail reads better as its own smaller line than as a
 * middle-dot run-on, so headings render the two parts separately.
 */
export function splitTitle(title: string): [string, string | null] {
  const i = title.indexOf(" · ");
  return i < 0 ? [title, null] : [title.slice(0, i), title.slice(i + 3)];
}

export function SplitTitle({ title, detailClassName = "" }: { title: string; detailClassName?: string }) {
  const [main, detail] = splitTitle(title);
  return (
    <>
      {main}
      {detail ? (
        <span className={`mt-0.5 block font-sans text-[0.62em] font-bold leading-snug ${detailClassName}`}>
          {detail}
        </span>
      ) : null}
    </>
  );
}
