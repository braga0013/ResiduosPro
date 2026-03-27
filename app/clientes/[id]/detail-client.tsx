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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChevronLeft, Pencil, X, Check } from 'lucide-react'

type Cliente = { id: string; razao_social: string; setor?: string; contato_nome?: string; contato_email?: string; status: string; created_at: string }
type ProdutoCliente = { data_uso?: string; feedback?: string; produtos: { id: string; nome_tecnico: string; categoria?: string } | null }

export function ClienteDetail({ cliente, produtos }: { cliente: Cliente; produtos: ProdutoCliente[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    razao_social: cliente.razao_social, setor: cliente.setor ?? '',
    contato_nome: cliente.contato_nome ?? '', contato_email: cliente.contato_email ?? '', status: cliente.status,
  })

  function set(field: string, value: string) { setForm((p) => ({ ...p, [field]: value })) }

  async function handleSave() {
    setSaving(true)
    const { error } = await createClient().from('clientes').update({
      razao_social: form.razao_social, setor: form.setor || null,
      contato_nome: form.contato_nome || null, contato_email: form.contato_email || null, status: form.status,
    }).eq('id', cliente.id)
    setSaving(false)
    if (error) { toast.error('Erro ao salvar', { description: error.message }); return }
    toast.success('Cliente atualizado!')
    setEditing(false); router.refresh()
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl">
      <div className="mb-6">
        <Link href="/clientes" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-4 transition-colors">
          <ChevronLeft className="w-3.5 h-3.5" /> Clientes
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900">{cliente.razao_social}</h1>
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
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Dados do Cliente</h2>
            {editing ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5"><Label>Razão Social *</Label><Input value={form.razao_social} onChange={(e) => set('razao_social', e.target.value)} required /></div>
                <div className="col-span-2 space-y-1.5"><Label>Setor</Label><Input value={form.setor} onChange={(e) => set('setor', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Nome do Contato</Label><Input value={form.contato_nome} onChange={(e) => set('contato_nome', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>E-mail</Label><Input type="email" value={form.contato_email} onChange={(e) => set('contato_email', e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => set('status', String(v ?? 'ativo'))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="ativo">Ativo</SelectItem><SelectItem value="inativo">Inativo</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <DetailField label="Razão Social" value={cliente.razao_social} />
                <DetailField label="Setor" value={cliente.setor} />
                <DetailField label="Nome do Contato" value={cliente.contato_nome} />
                <DetailField label="E-mail do Contato" value={cliente.contato_email} />
                <DetailField label="Cadastrado em" value={new Date(cliente.created_at).toLocaleDateString('pt-BR')} />
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">Produtos Recebidos</h2>
            <p className="text-xs text-gray-400 mb-4">{produtos.length} produtos</p>
            {produtos.length === 0 ? (
              <p className="text-xs text-gray-400">Nenhum produto vinculado</p>
            ) : (
              <div className="space-y-2">
                {produtos.map((pc, i) => pc.produtos && (
                  <Link key={i} href={`/produtos/${pc.produtos.id}`}
                    className="block p-3 rounded-lg border border-gray-100 hover:border-primary/30 hover:bg-gray-50 transition-colors">
                    <p className="text-xs font-medium text-gray-800">{pc.produtos.nome_tecnico}</p>
                    {pc.produtos.categoria && <p className="text-xs text-gray-400 mt-0.5">{pc.produtos.categoria}</p>}
                    {pc.data_uso && <p className="text-xs text-gray-400">{new Date(pc.data_uso).toLocaleDateString('pt-BR')}</p>}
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
