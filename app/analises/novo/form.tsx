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

type Residuo = { id: string; nome_tecnico: string }
type Componente = { nome_componente: string; percentual: string }

export function AnaliseForm({ residuos }: { residuos: Residuo[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [componentes, setComponentes] = useState<Componente[]>([{ nome_componente: '', percentual: '' }])
  const [form, setForm] = useState({
    residuo_id: '', ph: '', viscosidade: '', ponto_fusao: '',
    solubilidade: '', densidade: '', classificacao_risco: '',
    resultado: '', responsavel: '',
    data_analise: new Date().toISOString().split('T')[0],
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function setComponente(idx: number, field: keyof Componente, value: string) {
    setComponentes((prev) => prev.map((c, i) => i === idx ? { ...c, [field]: value } : c))
  }

  function addComponente() {
    setComponentes((prev) => [...prev, { nome_componente: '', percentual: '' }])
  }

  function removeComponente(idx: number) {
    setComponentes((prev) => prev.filter((_, i) => i !== idx))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()

    const { data: analise, error } = await supabase
      .from('analises_quimicas')
      .insert({
        residuo_id: form.residuo_id || null,
        ph: form.ph ? parseFloat(form.ph) : null,
        viscosidade: form.viscosidade ? parseFloat(form.viscosidade) : null,
        ponto_fusao: form.ponto_fusao ? parseFloat(form.ponto_fusao) : null,
        solubilidade: form.solubilidade || null,
        densidade: form.densidade ? parseFloat(form.densidade) : null,
        classificacao_risco: form.classificacao_risco || null,
        resultado: form.resultado || null,
        responsavel: form.responsavel || null,
        data_analise: form.data_analise,
      })
      .select('id')
      .single()

    if (error || !analise) {
      toast.error('Erro ao registrar análise', { description: error?.message })
      setLoading(false)
      return
    }

    const comps = componentes.filter((c) => c.nome_componente.trim())
    if (comps.length > 0) {
      await supabase.from('componentes_quimicos').insert(
        comps.map((c) => ({
          analise_id: analise.id,
          nome_componente: c.nome_componente,
          percentual: c.percentual ? parseFloat(c.percentual) : null,
        }))
      )
    }

    setLoading(false)
    toast.success('Análise registrada com sucesso!')
    router.push('/analises')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent className="pt-6 space-y-5">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label>Resíduo</Label>
              <Select onValueChange={(v) => set('residuo_id', String(v ?? ''))}>
                <SelectTrigger><SelectValue placeholder="Selecione o resíduo..." /></SelectTrigger>
                <SelectContent>
                  {residuos.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.nome_tecnico}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ph">pH</Label>
              <Input id="ph" type="number" step="0.01" value={form.ph} onChange={(e) => set('ph', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="densidade">Densidade (g/cm³)</Label>
              <Input id="densidade" type="number" step="0.001" value={form.densidade} onChange={(e) => set('densidade', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="viscosidade">Viscosidade (cP)</Label>
              <Input id="viscosidade" type="number" step="0.01" value={form.viscosidade} onChange={(e) => set('viscosidade', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ponto_fusao">Ponto de Fusão (°C)</Label>
              <Input id="ponto_fusao" type="number" step="0.1" value={form.ponto_fusao} onChange={(e) => set('ponto_fusao', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="solubilidade">Solubilidade</Label>
              <Input id="solubilidade" value={form.solubilidade} onChange={(e) => set('solubilidade', e.target.value)} placeholder="Ex: Solúvel em água" />
            </div>
            <div className="space-y-2">
              <Label>Classificação de Risco</Label>
              <Select onValueChange={(v) => set('classificacao_risco', String(v ?? ''))}>
                <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="baixo">Baixo</SelectItem>
                  <SelectItem value="medio">Médio</SelectItem>
                  <SelectItem value="alto">Alto</SelectItem>
                  <SelectItem value="critico">Crítico</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="responsavel">Responsável</Label>
              <Input id="responsavel" value={form.responsavel} onChange={(e) => set('responsavel', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="data_analise">Data da Análise</Label>
              <Input id="data_analise" type="date" value={form.data_analise} onChange={(e) => set('data_analise', e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="resultado">Resultado / Conclusão</Label>
            <Textarea id="resultado" value={form.resultado} onChange={(e) => set('resultado', e.target.value)} rows={2} />
          </div>

          {/* Componentes químicos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Componentes Químicos</Label>
              <Button type="button" variant="outline" size="sm" onClick={addComponente}>+ Adicionar</Button>
            </div>
            {componentes.map((c, idx) => (
              <div key={idx} className="flex gap-3 items-center">
                <Input
                  placeholder="Nome do componente"
                  value={c.nome_componente}
                  onChange={(e) => setComponente(idx, 'nome_componente', e.target.value)}
                  className="flex-1"
                />
                <Input
                  placeholder="%"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={c.percentual}
                  onChange={(e) => setComponente(idx, 'percentual', e.target.value)}
                  className="w-24"
                />
                {componentes.length > 1 && (
                  <Button type="button" variant="outline" size="sm" onClick={() => removeComponente(idx)} className="text-red-500">✕</Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? 'Salvando...' : 'Registrar Análise'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push('/analises')}>Cancelar</Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

