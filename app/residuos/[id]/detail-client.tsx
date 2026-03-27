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

type Residuo = {
  id: string; nome_tecnico: string; nome_popular?: string; status: string
  quantidade_kg?: number; unidade?: string; data_entrada?: string
  localizacao?: string; observacoes?: string; fornecedor_id?: string
  fornecedores?: { razao_social: string } | null; created_at: string
}
type Analise = { id: string; data_analise?: string; classificacao_risco?: string; resultado?: string; responsavel?: string }
type Fornecedor = { id: string; razao_social: string }

export function ResiduoDetail({
  residuo, analises, fornecedores,
}: {
  residuo: Residuo; analises: Analise[]; fornecedores: Fornecedor[]
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    nome_tecnico: residuo.nome_tecnico ?? '',
    nome_popular: residuo.nome_popular ?? '',
    quantidade_kg: String(residuo.quantidade_kg ?? ''),
    unidade: residuo.unidade ?? 'kg',
    data_entrada: residuo.data_entrada ?? '',
    localizacao: residuo.localizacao ?? '',
    observacoes: residuo.observacoes ?? '',
    fornecedor_id: residuo.fornecedor_id ?? '',
    status: residuo.status,
  })

  function set(field: string, value: string) {
    setForm((p) => ({ ...p, [field]: value }))
  }

  async function handleSave() {
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('residuos').update({
      nome_tecnico: form.nome_tecnico,
      nome_popular: form.nome_popular || null,
      quantidade_kg: form.quantidade_kg ? parseFloat(form.quantidade_kg) : null,
      unidade: form.unidade,
      data_entrada: form.data_entrada || null,
      localizacao: form.localizacao || null,
      observacoes: form.observacoes || null,
      fornecedor_id: form.fornecedor_id || null,
      status: form.status,
    }).eq('id', residuo.id)
    setSaving(false)
    if (error) { toast.error('Erro ao salvar', { description: error.message }); return }
    toast.success('Resíduo atualizado!')
    setEditing(false)
    router.refresh()
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Link href="/residuos" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-4 transition-colors">
          <ChevronLeft className="w-3.5 h-3.5" /> Resíduos
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900">{residuo.nome_tecnico}</h1>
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
        {/* Dados principais */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Informações Gerais</h2>
            {editing ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Nome Técnico *</Label>
                  <Input value={form.nome_tecnico} onChange={(e) => set('nome_tecnico', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Nome Popular</Label>
                  <Input value={form.nome_popular} onChange={(e) => set('nome_popular', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Quantidade</Label>
                  <Input type="number" value={form.quantidade_kg} onChange={(e) => set('quantidade_kg', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Unidade</Label>
                  <Select value={form.unidade} onValueChange={(v) => set('unidade', String(v ?? 'kg'))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="ton">ton</SelectItem>
                      <SelectItem value="L">L</SelectItem>
                      <SelectItem value="m³">m³</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Data de Entrada</Label>
                  <Input type="date" value={form.data_entrada} onChange={(e) => set('data_entrada', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => set('status', String(v ?? 'pendente'))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="em_analise">Em Análise</SelectItem>
                      <SelectItem value="aprovado">Aprovado</SelectItem>
                      <SelectItem value="rejeitado">Rejeitado</SelectItem>
                      <SelectItem value="em_transformacao">Em Transformação</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Localização</Label>
                  <Input value={form.localizacao} onChange={(e) => set('localizacao', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Fornecedor</Label>
                  <Select value={form.fornecedor_id} onValueChange={(v) => set('fornecedor_id', String(v ?? ''))}>
                    <SelectTrigger><SelectValue placeholder="Selecione…" /></SelectTrigger>
                    <SelectContent>
                      {fornecedores.map((f) => <SelectItem key={f.id} value={f.id}>{f.razao_social}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Observações</Label>
                  <Textarea value={form.observacoes} onChange={(e) => set('observacoes', e.target.value)} rows={3} />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <DetailField label="Nome Técnico" value={residuo.nome_tecnico} />
                <DetailField label="Nome Popular" value={residuo.nome_popular} />
                <DetailField label="Quantidade" value={residuo.quantidade_kg != null ? `${residuo.quantidade_kg} ${residuo.unidade}` : null} />
                <DetailField label="Data de Entrada" value={residuo.data_entrada ? new Date(residuo.data_entrada).toLocaleDateString('pt-BR') : null} />
                <DetailField label="Localização" value={residuo.localizacao} />
                <DetailField label="Fornecedor" value={(residuo.fornecedores as { razao_social: string } | null)?.razao_social} />
                <div className="col-span-2">
                  <DetailField label="Observações" value={residuo.observacoes} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Metadados */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Metadados</h2>
            <div className="space-y-3">
              <DetailField label="Cadastrado em" value={new Date(residuo.created_at).toLocaleDateString('pt-BR')} />
              <DetailField label="Status atual">
                <StatusBadge status={residuo.status} />
              </DetailField>
            </div>
          </div>

          {/* Análises vinculadas */}
          {analises.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-4">Análises Químicas</h2>
              <div className="space-y-2">
                {analises.map((a) => (
                  <Link key={a.id} href={`/analises/${a.id}`}
                    className="block p-3 rounded-lg border border-gray-100 hover:border-primary/30 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-gray-700">{a.data_analise ? new Date(a.data_analise).toLocaleDateString('pt-BR') : 'S/data'}</p>
                      {a.classificacao_risco && <StatusBadge status={a.classificacao_risco} />}
                    </div>
                    {a.responsavel && <p className="text-xs text-gray-400">{a.responsavel}</p>}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

