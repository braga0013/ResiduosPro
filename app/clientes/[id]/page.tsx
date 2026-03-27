import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ClienteDetail } from './detail-client'

export default async function ClienteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: cliente }, { data: produtos }] = await Promise.all([
    supabase.from('clientes').select('*').eq('id', id).single(),
    supabase.from('produto_clientes').select('*, produtos(id, nome_tecnico, categoria)').eq('cliente_id', id),
  ])
  if (!cliente) notFound()
  return <ClienteDetail cliente={cliente} produtos={produtos ?? []} />
}
