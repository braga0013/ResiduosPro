import { createClient } from '@/lib/supabase/server'
import { TransformacaoForm } from './form'

export default async function NovaTransformacaoPage() {
  const supabase = await createClient()
  const { data: residuos } = await supabase
    .from('residuos')
    .select('id, nome_tecnico, quantidade_kg, unidade')
    .in('status', ['aprovado', 'pendente'])
    .order('nome_tecnico')

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nova Transformação</h1>
        <p className="text-gray-500 mt-1">Registre um novo processo de transformação de resíduos</p>
      </div>
      <TransformacaoForm residuos={residuos ?? []} />
    </div>
  )
}

