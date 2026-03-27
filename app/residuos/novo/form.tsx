'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'

type Fornecedor = { id: string; razao_social: string }

export function NovoResiduoForm({ fornecedores }: { fornecedores: Fornecedor[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    fornecedor_id: '',
    nome_tecnico: '',
    nome_popular: '',
    data_entrada: new Date().toISOString().split('T')[0],
    quantidade_kg: '',
    unidade: 'kg',
    status: 'pendente',
    localizacao: '',
    observacoes: '',
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.from('residuos').insert({
      fornecedor_id: form.fornecedor_id || null,
      nome_tecnico: form.nome_tecnico,
      nome_popular: form.nome_popular || null,
      data_entrada: form.data_entrada,
      quantidade_kg: parseFloat(form.quantidade_kg),
      unidade: form.unidade,
      status: form.status,
      localizacao: form.localizacao || null,
      observacoes: form.observacoes || null,
    })

    setLoading(false)

    if (error) {
      toast.error('Erro ao cadastrar resíduo', { description: error.message })
      return
    }

    toast.success('Resíduo cadastrado com sucesso!')
    router.push('/residuos')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent className="pt-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nome_tecnico">Nome Técnico *</Label>
              <Input id="nome_tecnico" value={form.nome_tecnico} onChange={(e) => set('nome_tecnico', e.target.value)} placeholder="Ex: Hidróxido de Sódio" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nome_popular">Nome Popular</Label>
              <Input id="nome_popular" value={form.nome_popular} onChange={(e) => set('nome_popular', e.target.value)} placeholder="Ex: Soda Cáustica" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fornecedor_id">Fornecedor</Label>
            <Select onValueChange={(v) => set('fornecedor_id', String(v ?? ''))}>
              <SelectTrigger id="fornecedor_id">
                <SelectValue placeholder="Selecione um fornecedor" />
              </SelectTrigger>
              <SelectContent>
                {fornecedores.length === 0 ? (
                  <SelectItem value="_none" disabled>Nenhum fornecedor cadastrado</SelectItem>
                ) : (
                  fornecedores.map((f) => (
                    <SelectItem key={f.id} value={f.id}>{f.razao_social}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantidade_kg">Quantidade *</Label>
              <Input id="quantidade_kg" type="number" min="0" step="0.01" value={form.quantidade_kg} onChange={(e) => set('quantidade_kg', e.target.value)} placeholder="0.00" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unidade">Unidade</Label>
              <Select defaultValue="kg" onValueChange={(v) => set('unidade', String(v ?? 'kg'))}>
                <SelectTrigger id="unidade"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="ton">ton</SelectItem>
                  <SelectItem value="L">L</SelectItem>
                  <SelectItem value="m³">m³</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="data_entrada">Data de Entrada</Label>
              <Input id="data_entrada" type="date" value={form.data_entrada} onChange={(e) => set('data_entrada', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select defaultValue="pendente" onValueChange={(v) => set('status', String(v ?? 'pendente'))}>
                <SelectTrigger id="status"><SelectValue /></SelectTrigger>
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
            <div className="space-y-2">
              <Label htmlFor="localizacao">Localização</Label>
              <Input id="localizacao" value={form.localizacao} onChange={(e) => set('localizacao', e.target.value)} placeholder="Ex: Galpão A, Prateleira 3" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea id="observacoes" value={form.observacoes} onChange={(e) => set('observacoes', e.target.value)} placeholder="Informações adicionais sobre o resíduo..." rows={3} />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? 'Salvando...' : 'Cadastrar Resíduo'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push('/residuos')}>Cancelar</Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

