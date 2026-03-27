import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ResiduoDetail } from './detail-client'

export default async function ResiduoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [
    { data: residuo },
    { data: analises },
    { data: fornecedores },
  ] = await Promise.all([
    supabase.from('residuos').select('*, fornecedores(razao_social)').eq('id', id).single(),
    supabase.from('analises_quimicas').select('id, data_analise, classificacao_risco, resultado, responsavel').eq('residuo_id', id).order('data_analise', { ascending: false }),
    supabase.from('fornecedores').select('id, razao_social').eq('status', 'ativo').order('razao_social'),
  ])

  if (!residuo) notFound()

  return <ResiduoDetail residuo={residuo} analises={analises ?? []} fornecedores={fornecedores ?? []} />
}
