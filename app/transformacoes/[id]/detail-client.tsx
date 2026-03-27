'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { StatusBadge } from '@/components/status-badge'
import { DetailField } from '@/components/detail-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChevronLeft, Pencil, X, Check } from 'lucide-react'

type Transformacao = { id: string; processo: string; responsavel?: string; status: string; data_inicio?: string; data_conclusao?: string; aproveitamento_percentual?: number; notas?: string; created_at: string }
type ResiduoVinculado = { residuos: { id: string; nome_tecnico: string; quantidade_kg?: number; unidade?: string } | null }
type Produto = { id: string; nome_tecnico: string; categoria?: string; quantidade_disponivel_kg?: number }

export function TransformacaoDetail({ transformacao, residuos, produtos }: { transformacao: Transformacao; residuos: ResiduoVinculado[]; produtos: Produto[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    processo: transformacao.processo, responsavel: transformacao.responsavel ?? '',
    status: transformacao.status, data_inicio: transformacao.data_inicio ?? '',
    data_conclusao: transformacao.data_conclusao ?? '',
    aproveitamento_percentual: String(transformacao.aproveitamento_percentual ?? ''),
    notas: transformacao.notas ?? '',
  })

  function set(field: string, value: string) { setForm((p) => ({ ...p, [field]: value })) }

  async function handleSave() {
    setSaving(true)
    const { error } = await createClient().from('transformacoes').update({
      processo: form.processo, responsavel: form.responsavel || null, status: form.status,
      data_inicio: form.data_inicio || null, data_conclusao: form.data_conclusao || null,
      aproveitamento_percentual: form.aproveitamento_percentual ? parseFloat(form.aproveitamento_percentual) : null,
      notas: form.notas || null,
    }).eq('id', transformacao.id)
    setSaving(false)
    if (error) { toast.error('Erro ao salvar', { description: error.message }); return }
    toast.success('Transformação atualizada!')
    setEditing(false); router.refresh()
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl">
      <div className="mb-6">
        <Link href="/transformacoes" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-4 transition-colors">
          <ChevronLeft className="w-3.5 h-3.5" /> Transformações
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900">{transformacao.processo}</h1>
            <StatusBadge status={form.status} />
          </div>
          <div className="flex gap-2 shrink-0">
            {editing ? (
              <>
                <Button size="sm" variant="outline" onClick={() => setEditing(false)}><X className="w-3.5 h-3.5 mr-1.5" />Cancelar</Button>
                <Button size="sm" disabled={saving} onClick={handleSave} className="bg-primary hover:bg-primary/90"><Check className="w-3.5 h-3.5 mr-1.5" />{saving ? 'Salvando…' : 'Salvar'}</Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}><Pencil className="w-3.5 h-3.5 mr-1.5" />Editar</Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Dados da Transformação</h2>
            {editing ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5"><Label>Processo *</Label><Input value={form.processo} onChange={(e) => set('processo', e.target.value)} required /></div>
                <div className="space-y-1.5"><Label>Responsável</Label><Input value={form.responsavel} onChange={(e) => set('responsavel', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => set('status', String(v ?? 'pendente'))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="em_andamento">Em Andamento</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Data Início</Label><Input type="date" value={form.data_inicio} onChange={(e) => set('data_inicio', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Data Conclusão</Label><Input type="date" value={form.data_conclusao} onChange={(e) => set('data_conclusao', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Aproveitamento (%)</Label><Input type="number" min="0" max="100" step="0.1" value={form.aproveitamento_percentual} onChange={(e) => set('aproveitamento_percentual', e.target.value)} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Notas</Label><Textarea value={form.notas} onChange={(e) => set('notas', e.target.value)} rows={3} /></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <DetailField label="Processo" value={transformacao.processo} />
                <DetailField label="Responsável" value={transformacao.responsavel} />
                <DetailField label="Data Início" value={transformacao.data_inicio ? new Date(transformacao.data_inicio).toLocaleDateString('pt-BR') : null} />
                <DetailField label="Data Conclusão" value={transformacao.data_conclusao ? new Date(transformacao.data_conclusao).toLocaleDateString('pt-BR') : null} />
                <DetailField label="Aproveitamento" value={transformacao.aproveitamento_percentual != null ? `${transformacao.aproveitamento_percentual}%` : null} />
                <DetailField label="Cadastrado em" value={new Date(transformacao.created_at).toLocaleDateString('pt-BR')} />
                <div className="col-span-2"><DetailField label="Notas" value={transformacao.notas} /></div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Resíduos de entrada */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">Resíduos de Entrada</h2>
            <p className="text-xs text-gray-400 mb-4">{residuos.length} itens</p>
            {residuos.length === 0 ? <p className="text-xs text-gray-400">Nenhum</p> : (
              <div className="space-y-2">
                {residuos.map((r, i) => r.residuos && (
                  <Link key={i} href={`/residuos/${r.residuos.id}`}
                    className="block p-3 rounded-lg border border-gray-100 hover:border-primary/30 hover:bg-gray-50 transition-colors">
                    <p className="text-xs font-medium text-gray-800">{r.residuos.nome_tecnico}</p>
                    <p className="text-xs text-gray-400">{r.residuos.quantidade_kg} {r.residuos.unidade}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Produtos gerados */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">Produtos Gerados</h2>
            <p className="text-xs text-gray-400 mb-4">{produtos.length} produtos</p>
            {produtos.length === 0 ? <p className="text-xs text-gray-400">Nenhum produto ainda</p> : (
              <div className="space-y-2">
                {produtos.map((p) => (
                  <Link key={p.id} href={`/produtos/${p.id}`}
                    className="block p-3 rounded-lg border border-gray-100 hover:border-primary/30 hover:bg-gray-50 transition-colors">
                    <p className="text-xs font-medium text-gray-800">{p.nome_tecnico}</p>
                    {p.categoria && <p className="text-xs text-gray-400">{p.categoria}</p>}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
