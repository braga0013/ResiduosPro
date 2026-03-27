import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { AnaliseDetail } from './detail-client'

export default async function AnaliseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: analise }, { data: componentes }, { data: residuos }] = await Promise.all([
    supabase.from('analises_quimicas').select('*, residuos(id, nome_tecnico)').eq('id', id).single(),
    supabase.from('componentes_quimicos').select('*').eq('analise_id', id),
    supabase.from('residuos').select('id, nome_tecnico').order('nome_tecnico'),
  ])
  if (!analise) notFound()
  return <AnaliseDetail analise={analise} componentes={componentes ?? []} residuos={residuos ?? []} />
}
