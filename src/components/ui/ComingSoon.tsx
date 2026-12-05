export function ComingSoon({ phase, items }: { phase: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 p-6 dark:border-stone-700">
      <p className="font-medium">Připravujeme – {phase}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-stone-600 dark:text-stone-400">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  )
}
