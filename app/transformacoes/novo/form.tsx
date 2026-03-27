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

type Residuo = { id: string; nome_tecnico: string; quantidade_kg: number; unidade: string }

export function TransformacaoForm({ residuos }: { residuos: Residuo[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [residuosSelecionados, setResiduosSelecionados] = useState<string[]>([])
  const [form, setForm] = useState({
    processo: '', responsavel: '', status: 'pendente',
    data_inicio: '', data_conclusao: '',
    aproveitamento_percentual: '', notas: '',
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggleResiduo(id: string) {
    setResiduosSelecionados((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()

    const { data: transformacao, error } = await supabase
      .from('transformacoes')
      .insert({
        processo: form.processo,
        responsavel: form.responsavel || null,
        status: form.status,
        data_inicio: form.data_inicio || null,
        data_conclusao: form.data_conclusao || null,
        aproveitamento_percentual: form.aproveitamento_percentual ? parseFloat(form.aproveitamento_percentual) : null,
        notas: form.notas || null,
      })
      .select('id')
      .single()

    if (error || !transformacao) {
      toast.error('Erro ao registrar transformação', { description: error?.message })
      setLoading(false)
      return
    }

    if (residuosSelecionados.length > 0) {
      await supabase.from('transformacao_residuos').insert(
        residuosSelecionados.map((rid) => ({
          transformacao_id: transformacao.id,
          residuo_id: rid,
        }))
      )
    }

    setLoading(false)
    toast.success('Transformação registrada com sucesso!')
    router.push('/transformacoes')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent className="pt-6 space-y-5">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label htmlFor="processo">Processo *</Label>
              <Input id="processo" value={form.processo} onChange={(e) => set('processo', e.target.value)} placeholder="Ex: Neutralização Ácido-Base" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="responsavel">Responsável</Label>
              <Input id="responsavel" value={form.responsavel} onChange={(e) => set('responsavel', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select defaultValue="pendente" onValueChange={(v) => set('status', String(v ?? 'pendente'))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pendente">Pendente</SelectItem>
                  <SelectItem value="em_andamento">Em Andamento</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                  <SelectItem value="cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="data_inicio">Data Início</Label>
              <Input id="data_inicio" type="date" value={form.data_inicio} onChange={(e) => set('data_inicio', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="data_conclusao">Data Conclusão</Label>
              <Input id="data_conclusao" type="date" value={form.data_conclusao} onChange={(e) => set('data_conclusao', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aproveitamento">Aproveitamento (%)</Label>
              <Input id="aproveitamento" type="number" min="0" max="100" step="0.1"
                value={form.aproveitamento_percentual} onChange={(e) => set('aproveitamento_percentual', e.target.value)} placeholder="0 – 100" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notas">Notas</Label>
            <Textarea id="notas" value={form.notas} onChange={(e) => set('notas', e.target.value)} rows={3} />
          </div>

          {residuos.length > 0 && (
            <div className="space-y-2">
              <Label>Resíduos utilizados</Label>
              <div className="border rounded-lg divide-y max-h-48 overflow-y-auto">
                {residuos.map((r) => (
                  <label key={r.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={residuosSelecionados.includes(r.id)}
                      onChange={() => toggleResiduo(r.id)}
                      className="rounded"
                    />
                    <span className="text-sm">{r.nome_tecnico}</span>
                    <span className="text-xs text-gray-400 ml-auto">{r.quantidade_kg} {r.unidade}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? 'Salvando...' : 'Registrar Transformação'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push('/transformacoes')}>Cancelar</Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

