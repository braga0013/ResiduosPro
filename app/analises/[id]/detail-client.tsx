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

type Analise = { id: string; residuo_id?: string; ph?: number; viscosidade?: number; ponto_fusao?: number; solubilidade?: string; densidade?: number; classificacao_risco?: string; resultado?: string; responsavel?: string; data_analise?: string; created_at: string; residuos?: { id: string; nome_tecnico: string } | null }
type Componente = { id: string; nome_componente: string; percentual?: number }
type Residuo = { id: string; nome_tecnico: string }

export function AnaliseDetail({ analise, componentes, residuos }: { analise: Analise; componentes: Componente[]; residuos: Residuo[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    residuo_id: analise.residuo_id ?? '',
    ph: String(analise.ph ?? ''), viscosidade: String(analise.viscosidade ?? ''),
    ponto_fusao: String(analise.ponto_fusao ?? ''), solubilidade: analise.solubilidade ?? '',
    densidade: String(analise.densidade ?? ''), classificacao_risco: analise.classificacao_risco ?? '',
    resultado: analise.resultado ?? '', responsavel: analise.responsavel ?? '',
    data_analise: analise.data_analise ?? '',
  })

  function set(field: string, value: string) { setForm((p) => ({ ...p, [field]: value })) }

  async function handleSave() {
    setSaving(true)
    const { error } = await createClient().from('analises_quimicas').update({
      residuo_id: form.residuo_id || null,
      ph: form.ph ? parseFloat(form.ph) : null,
      viscosidade: form.viscosidade ? parseFloat(form.viscosidade) : null,
      ponto_fusao: form.ponto_fusao ? parseFloat(form.ponto_fusao) : null,
      solubilidade: form.solubilidade || null,
      densidade: form.densidade ? parseFloat(form.densidade) : null,
      classificacao_risco: form.classificacao_risco || null,
      resultado: form.resultado || null,
      responsavel: form.responsavel || null,
      data_analise: form.data_analise || null,
    }).eq('id', analise.id)
    setSaving(false)
    if (error) { toast.error('Erro ao salvar', { description: error.message }); return }
    toast.success('Análise atualizada!')
    setEditing(false); router.refresh()
  }

  const residuoVinculado = analise.residuos as { id: string; nome_tecnico: string } | null

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl">
      <div className="mb-6">
        <Link href="/analises" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-4 transition-colors">
          <ChevronLeft className="w-3.5 h-3.5" /> Análises Químicas
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900">
              {residuoVinculado?.nome_tecnico ?? 'Análise Química'}
            </h1>
            {analise.classificacao_risco && <StatusBadge status={analise.classificacao_risco} />}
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
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Dados Analíticos</h2>
            {editing ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5"><Label>Resíduo</Label>
                  <Select value={form.residuo_id} onValueChange={(v) => set('residuo_id', String(v ?? ''))}>
                    <SelectTrigger><SelectValue placeholder="Selecione…" /></SelectTrigger>
                    <SelectContent>{residuos.map((r) => <SelectItem key={r.id} value={r.id}>{r.nome_tecnico}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>pH</Label><Input type="number" step="0.01" value={form.ph} onChange={(e) => set('ph', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Densidade (g/cm³)</Label><Input type="number" step="0.001" value={form.densidade} onChange={(e) => set('densidade', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Viscosidade (cP)</Label><Input type="number" step="0.01" value={form.viscosidade} onChange={(e) => set('viscosidade', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Ponto de Fusão (°C)</Label><Input type="number" step="0.1" value={form.ponto_fusao} onChange={(e) => set('ponto_fusao', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Solubilidade</Label><Input value={form.solubilidade} onChange={(e) => set('solubilidade', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Classificação de Risco</Label>
                  <Select value={form.classificacao_risco} onValueChange={(v) => set('classificacao_risco', String(v ?? ''))}>
                    <SelectTrigger><SelectValue placeholder="Selecione…" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baixo">Baixo</SelectItem>
                      <SelectItem value="medio">Médio</SelectItem>
                      <SelectItem value="alto">Alto</SelectItem>
                      <SelectItem value="critico">Crítico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Responsável</Label><Input value={form.responsavel} onChange={(e) => set('responsavel', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Data da Análise</Label><Input type="date" value={form.data_analise} onChange={(e) => set('data_analise', e.target.value)} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Resultado / Conclusão</Label><Textarea value={form.resultado} onChange={(e) => set('resultado', e.target.value)} rows={2} /></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <DetailField label="Resíduo">
                  {residuoVinculado ? (
                    <Link href={`/residuos/${residuoVinculado.id}`} className="text-sm text-primary hover:underline">{residuoVinculado.nome_tecnico}</Link>
                  ) : undefined}
                </DetailField>
                <DetailField label="Data da Análise" value={analise.data_analise ? new Date(analise.data_analise).toLocaleDateString('pt-BR') : null} />
                <DetailField label="pH" value={analise.ph} />
                <DetailField label="Densidade" value={analise.densidade != null ? `${analise.densidade} g/cm³` : null} />
                <DetailField label="Viscosidade" value={analise.viscosidade != null ? `${analise.viscosidade} cP` : null} />
                <DetailField label="Ponto de Fusão" value={analise.ponto_fusao != null ? `${analise.ponto_fusao} °C` : null} />
                <DetailField label="Solubilidade" value={analise.solubilidade} />
                <DetailField label="Responsável" value={analise.responsavel} />
                <div className="col-span-2"><DetailField label="Resultado" value={analise.resultado} /></div>
              </div>
            )}
          </div>

          {/* Componentes */}
          {componentes.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-4">Componentes Químicos</h2>
              <div className="divide-y divide-gray-100">
                {componentes.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2.5">
                    <span className="text-sm text-gray-800">{c.nome_componente}</span>
                    {c.percentual != null && (
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(c.percentual, 100)}%` }} />
                        </div>
                        <span className="text-xs text-gray-500 w-10 text-right">{c.percentual}%</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Resumo</h2>
            <div className="space-y-3">
              {analise.classificacao_risco && (
                <DetailField label="Classificação de Risco">
                  <StatusBadge status={analise.classificacao_risco} />
                </DetailField>
              )}
              <DetailField label="Cadastrado em" value={new Date(analise.created_at).toLocaleDateString('pt-BR')} />
              <DetailField label="Componentes" value={componentes.length > 0 ? `${componentes.length} identificados` : undefined} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
