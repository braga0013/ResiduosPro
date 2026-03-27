'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { useTransition } from 'react'

const statusOptions = [
  { value: 'todos', label: 'Todos' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'em_analise', label: 'Em Análise' },
  { value: 'aprovado', label: 'Aprovado' },
  { value: 'rejeitado', label: 'Rejeitado' },
  { value: 'em_transformacao', label: 'Em Transformação' },
  { value: 'concluido', label: 'Concluído' },
]

export function ResiduosFiltros({
  statusAtual,
  buscaAtual,
}: {
  statusAtual?: string
  buscaAtual?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'todos') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    startTransition(() => {
      router.push(`/residuos?${params.toString()}`)
    })
  }

  return (
    <div className="flex gap-3 mb-4 flex-wrap">
      <Input
        placeholder="Buscar por nome..."
        defaultValue={buscaAtual}
        className="max-w-xs"
        onChange={(e) => updateParam('q', e.target.value)}
      />
      <div className="flex gap-2 flex-wrap">
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => updateParam('status', opt.value)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              (statusAtual ?? 'todos') === opt.value
                ? 'bg-green-600 text-white border-green-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-green-400'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

