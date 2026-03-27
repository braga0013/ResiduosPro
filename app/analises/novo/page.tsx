import { createClient } from '@/lib/supabase/server'
import { AnaliseForm } from './form'

export default async function NovaAnalisePage() {
  const supabase = await createClient()
  const { data: residuos } = await supabase
    .from('residuos')
    .select('id, nome_tecnico')
    .order('nome_tecnico')

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nova Análise Química</h1>
        <p className="text-gray-500 mt-1">Registre os dados analíticos de um resíduo</p>
      </div>
      <AnaliseForm residuos={residuos ?? []} />
    </div>
  )
}

