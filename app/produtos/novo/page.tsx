import { createClient } from '@/lib/supabase/server'
import { ProdutoForm } from './form'

export default async function NovoProdutoPage() {
  const supabase = await createClient()
  const { data: transformacoes } = await supabase
    .from('transformacoes')
    .select('id, processo')
    .eq('status', 'concluido')
    .order('processo')

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Novo Produto</h1>
        <p className="text-gray-500 mt-1">Cadastre um produto gerado a partir de uma transformação</p>
      </div>
      <ProdutoForm transformacoes={transformacoes ?? []} />
    </div>
  )
}

