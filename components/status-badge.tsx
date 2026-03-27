const statusMap: Record<string, { label: string; className: string }> = {
  pendente:          { label: 'Pendente',          className: 'bg-amber-50 text-amber-700 border-amber-200' },
  em_analise:        { label: 'Em Análise',        className: 'bg-blue-50 text-blue-700 border-blue-200' },
  aprovado:          { label: 'Aprovado',          className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejeitado:         { label: 'Rejeitado',         className: 'bg-red-50 text-red-700 border-red-200' },
  em_transformacao:  { label: 'Em Transformação',  className: 'bg-violet-50 text-violet-700 border-violet-200' },
  concluido:         { label: 'Concluído',         className: 'bg-zinc-100 text-zinc-600 border-zinc-200' },
  em_andamento:      { label: 'Em Andamento',      className: 'bg-sky-50 text-sky-700 border-sky-200' },
  cancelado:         { label: 'Cancelado',         className: 'bg-red-50 text-red-600 border-red-200' },
  ativo:             { label: 'Ativo',             className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  inativo:           { label: 'Inativo',           className: 'bg-zinc-100 text-zinc-500 border-zinc-200' },
  baixo:             { label: 'Risco Baixo',       className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  medio:             { label: 'Risco Médio',       className: 'bg-amber-50 text-amber-700 border-amber-200' },
  alto:              { label: 'Risco Alto',        className: 'bg-orange-50 text-orange-700 border-orange-200' },
  critico:           { label: 'Risco Crítico',     className: 'bg-red-50 text-red-700 border-red-200' },
}

export function StatusBadge({ status }: { status: string }) {
  const cfg = statusMap[status] ?? { label: status, className: 'bg-zinc-100 text-zinc-500 border-zinc-200' }
  return (
    <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.className}`}>
      {cfg.label}
    </span>
  )
}

export function statusLabel(status: string) {
  return statusMap[status]?.label ?? status
}
