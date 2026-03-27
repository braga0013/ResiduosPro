import { createClient } from '@/lib/supabase/server'
import { NovoResiduoForm } from './form'

export default async function NovoResiduoPage() {
  const supabase = await createClient()
  const { data: fornecedores } = await supabase
    .from('fornecedores')
    .select('id, razao_social')
    .eq('status', 'ativo')
    .order('razao_social')

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Novo Resíduo</h1>
        <p className="text-gray-500 mt-1">Cadastre um novo resíduo industrial</p>
      </div>
      <NovoResiduoForm fornecedores={fornecedores ?? []} />
    </div>
  )
}

