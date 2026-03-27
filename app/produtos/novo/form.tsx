'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type Transformacao = { id: string; processo: string }

export function ProdutoForm({ transformacoes }: { transformacoes: Transformacao[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    transformacao_id: '', nome_tecnico: '', nome_uso: '',
    categoria: '', descricao: '',
    similaridade_percentual: '', quantidade_disponivel_kg: '',
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.from('produtos').insert({
      transformacao_id: form.transformacao_id || null,
      nome_tecnico: form.nome_tecnico,
      nome_uso: form.nome_uso || null,
      categoria: form.categoria || null,
      descricao: form.descricao || null,
      similaridade_percentual: form.similaridade_percentual ? parseFloat(form.similaridade_percentual) : null,
      quantidade_disponivel_kg: form.quantidade_disponivel_kg ? parseFloat(form.quantidade_disponivel_kg) : null,
    })
    setLoading(false)
    if (error) {
      toast.error('Erro ao cadastrar produto', { description: error.message })
      return
    }
    toast.success('Produto cadastrado com sucesso!')
    router.push('/produtos')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent className="pt-6 space-y-4">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nome_tecnico">Nome Técnico *</Label>
              <Input id="nome_tecnico" value={form.nome_tecnico} onChange={(e) => set('nome_tecnico', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nome_uso">Nome de Uso</Label>
              <Input id="nome_uso" value={form.nome_uso} onChange={(e) => set('nome_uso', e.target.value)} placeholder="Como é comercializado" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="categoria">Categoria</Label>
              <Input id="categoria" value={form.categoria} onChange={(e) => set('categoria', e.target.value)} placeholder="Ex: Combustível, Aditivo..." />
            </div>
            <div className="space-y-2">
              <Label>Transformação de Origem</Label>
              <Select onValueChange={(v) => set('transformacao_id', String(v ?? ''))}>
                <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                <SelectContent>
                  {transformacoes.length === 0 ? (
                    <SelectItem value="_none" disabled>Nenhuma transformação concluída</SelectItem>
                  ) : (
                    transformacoes.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.processo}</SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="similaridade">Similaridade com produto original (%)</Label>
              <Input id="similaridade" type="number" min="0" max="100" step="0.1"
                value={form.similaridade_percentual} onChange={(e) => set('similaridade_percentual', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantidade">Quantidade Disponível (kg)</Label>
              <Input id="quantidade" type="number" min="0" step="0.01"
                value={form.quantidade_disponivel_kg} onChange={(e) => set('quantidade_disponivel_kg', e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição</Label>
            <Textarea id="descricao" value={form.descricao} onChange={(e) => set('descricao', e.target.value)} rows={3} />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? 'Salvando...' : 'Cadastrar Produto'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push('/produtos')}>Cancelar</Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

