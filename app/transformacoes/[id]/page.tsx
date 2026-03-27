import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { TransformacaoDetail } from './detail-client'

export default async function TransformacaoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: transformacao }, { data: residuos }, { data: produtos }] = await Promise.all([
    supabase.from('transformacoes').select('*').eq('id', id).single(),
    supabase.from('transformacao_residuos').select('*, residuos(id, nome_tecnico, quantidade_kg, unidade)').eq('transformacao_id', id),
    supabase.from('produtos').select('id, nome_tecnico, categoria, quantidade_disponivel_kg').eq('transformacao_id', id),
  ])
  if (!transformacao) notFound()
  return <TransformacaoDetail transformacao={transformacao} residuos={residuos ?? []} produtos={produtos ?? []} />
}
