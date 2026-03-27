import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ProdutoDetail } from './detail-client'

export default async function ProdutoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: produto }, { data: transformacoes }, { data: clientes }] = await Promise.all([
    supabase.from('produtos').select('*, transformacoes(id, processo)').eq('id', id).single(),
    supabase.from('transformacoes').select('id, processo').eq('status', 'concluido').order('processo'),
    supabase.from('produto_clientes').select('*, clientes(id, razao_social)').eq('produto_id', id),
  ])
  if (!produto) notFound()
  return <ProdutoDetail produto={produto} transformacoes={transformacoes ?? []} clientesVinculados={clientes ?? []} />
}
