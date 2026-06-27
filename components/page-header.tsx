export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="border-b border-border bg-card px-6 py-3">
      <h1 className="text-sm font-bold text-foreground">{title}</h1>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </header>
  )
}
