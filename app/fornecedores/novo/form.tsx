'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function FornecedorForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    razao_social: '', cnpj: '', setor: '',
    contato_nome: '', contato_email: '', status: 'ativo',
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.from('fornecedores').insert({
      razao_social: form.razao_social,
      cnpj: form.cnpj || null,
      setor: form.setor || null,
      contato_nome: form.contato_nome || null,
      contato_email: form.contato_email || null,
      status: form.status,
    })
    setLoading(false)
    if (error) {
      toast.error('Erro ao cadastrar fornecedor', { description: error.message })
      return
    }
    toast.success('Fornecedor cadastrado com sucesso!')
    router.push('/fornecedores')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="razao_social">Razão Social *</Label>
            <Input id="razao_social" value={form.razao_social} onChange={(e) => set('razao_social', e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cnpj">CNPJ</Label>
              <Input id="cnpj" value={form.cnpj} onChange={(e) => set('cnpj', e.target.value)} placeholder="00.000.000/0000-00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="setor">Setor</Label>
              <Input id="setor" value={form.setor} onChange={(e) => set('setor', e.target.value)} placeholder="Ex: Petroquímica" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contato_nome">Nome do Contato</Label>
              <Input id="contato_nome" value={form.contato_nome} onChange={(e) => set('contato_nome', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contato_email">E-mail do Contato</Label>
              <Input id="contato_email" type="email" value={form.contato_email} onChange={(e) => set('contato_email', e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select defaultValue="ativo" onValueChange={(v) => set('status', String(v ?? 'ativo'))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ativo">Ativo</SelectItem>
                <SelectItem value="inativo">Inativo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? 'Salvando...' : 'Cadastrar Fornecedor'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push('/fornecedores')}>Cancelar</Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

