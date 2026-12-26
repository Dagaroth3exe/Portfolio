/** Section title written as a line of Python: `experiments.run()`, `import apparatus`. */
export default function CodeHeading({ id, subject, call }: { id: string; subject: string; call: string }) {
  return (
    <h2 id={id} className="code-heading">
      {subject}
      <span className="text-[var(--green)]">{call}</span>
    </h2>
  );
}
