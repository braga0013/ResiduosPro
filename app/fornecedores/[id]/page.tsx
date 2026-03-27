import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { FornecedorDetail } from './detail-client'

export default async function FornecedorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: fornecedor }, { data: residuos }] = await Promise.all([
    supabase.from('fornecedores').select('*').eq('id', id).single(),
    supabase.from('residuos').select('id, nome_tecnico, status, quantidade_kg, unidade, data_entrada').eq('fornecedor_id', id).order('created_at', { ascending: false }),
  ])
  if (!fornecedor) notFound()
  return <FornecedorDetail fornecedor={fornecedor} residuos={residuos ?? []} />
}
