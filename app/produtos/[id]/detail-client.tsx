'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { DetailField } from '@/components/detail-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChevronLeft, Pencil, X, Check } from 'lucide-react'

type Produto = { id: string; nome_tecnico: string; nome_uso?: string; categoria?: string; descricao?: string; similaridade_percentual?: number; quantidade_disponivel_kg?: number; transformacao_id?: string; transformacoes?: { id: string; processo: string } | null; created_at: string }
type Transformacao = { id: string; processo: string }
type ClienteVinculado = { data_uso?: string; feedback?: string; clientes: { id: string; razao_social: string } | null }

export function ProdutoDetail({ produto, transformacoes, clientesVinculados }: { produto: Produto; transformacoes: Transformacao[]; clientesVinculados: ClienteVinculado[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    nome_tecnico: produto.nome_tecnico,
    nome_uso: produto.nome_uso ?? '',
    categoria: produto.categoria ?? '',
    descricao: produto.descricao ?? '',
    similaridade_percentual: String(produto.similaridade_percentual ?? ''),
    quantidade_disponivel_kg: String(produto.quantidade_disponivel_kg ?? ''),
    transformacao_id: produto.transformacao_id ?? '',
  })

  function set(field: string, value: string) { setForm((p) => ({ ...p, [field]: value })) }

  async function handleSave() {
    setSaving(true)
    const { error } = await createClient().from('produtos').update({
      nome_tecnico: form.nome_tecnico, nome_uso: form.nome_uso || null,
      categoria: form.categoria || null, descricao: form.descricao || null,
      similaridade_percentual: form.similaridade_percentual ? parseFloat(form.similaridade_percentual) : null,
      quantidade_disponivel_kg: form.quantidade_disponivel_kg ? parseFloat(form.quantidade_disponivel_kg) : null,
      transformacao_id: form.transformacao_id || null,
    }).eq('id', produto.id)
    setSaving(false)
    if (error) { toast.error('Erro ao salvar', { description: error.message }); return }
    toast.success('Produto atualizado!')
    setEditing(false); router.refresh()
  }

  const transformacaoOrigem = produto.transformacoes as { id: string; processo: string } | null

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl">
      <div className="mb-6">
        <Link href="/produtos" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-4 transition-colors">
          <ChevronLeft className="w-3.5 h-3.5" /> Produtos
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{produto.nome_tecnico}</h1>
            {produto.nome_uso && <p className="text-sm text-gray-400 mt-0.5">{produto.nome_uso}</p>}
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
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Informações do Produto</h2>
            {editing ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label>Nome Técnico *</Label><Input value={form.nome_tecnico} onChange={(e) => set('nome_tecnico', e.target.value)} required /></div>
                <div className="space-y-1.5"><Label>Nome de Uso</Label><Input value={form.nome_uso} onChange={(e) => set('nome_uso', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Categoria</Label><Input value={form.categoria} onChange={(e) => set('categoria', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Transformação de Origem</Label>
                  <Select value={form.transformacao_id} onValueChange={(v) => set('transformacao_id', String(v ?? ''))}>
                    <SelectTrigger><SelectValue placeholder="Selecione…" /></SelectTrigger>
                    <SelectContent>{transformacoes.map((t) => <SelectItem key={t.id} value={t.id}>{t.processo}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Similaridade (%)</Label><Input type="number" min="0" max="100" step="0.1" value={form.similaridade_percentual} onChange={(e) => set('similaridade_percentual', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Quantidade Disponível (kg)</Label><Input type="number" min="0" step="0.01" value={form.quantidade_disponivel_kg} onChange={(e) => set('quantidade_disponivel_kg', e.target.value)} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Descrição</Label><Textarea value={form.descricao} onChange={(e) => set('descricao', e.target.value)} rows={3} /></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <DetailField label="Nome Técnico" value={produto.nome_tecnico} />
                <DetailField label="Nome de Uso" value={produto.nome_uso} />
                <DetailField label="Categoria" value={produto.categoria} />
                <DetailField label="Similaridade" value={produto.similaridade_percentual != null ? `${produto.similaridade_percentual}%` : null} />
                <DetailField label="Qtd. Disponível" value={produto.quantidade_disponivel_kg != null ? `${produto.quantidade_disponivel_kg} kg` : null} />
                <DetailField label="Transformação" value={transformacaoOrigem?.processo} />
                <div className="col-span-2"><DetailField label="Descrição" value={produto.descricao} /></div>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">Clientes que Receberam</h2>
            <p className="text-xs text-gray-400 mb-4">{clientesVinculados.length} clientes</p>
            {clientesVinculados.length === 0 ? (
              <p className="text-xs text-gray-400">Nenhum cliente vinculado</p>
            ) : (
              <div className="space-y-2">
                {clientesVinculados.map((pc, i) => pc.clientes && (
                  <Link key={i} href={`/clientes/${pc.clientes.id}`}
                    className="block p-3 rounded-lg border border-gray-100 hover:border-primary/30 hover:bg-gray-50 transition-colors">
                    <p className="text-xs font-medium text-gray-800">{pc.clientes.razao_social}</p>
                    {pc.data_uso && <p className="text-xs text-gray-400 mt-0.5">{new Date(pc.data_uso).toLocaleDateString('pt-BR')}</p>}
                    {pc.feedback && <p className="text-xs text-gray-500 mt-1 italic">"{pc.feedback}"</p>}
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
