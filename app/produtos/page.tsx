import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, ArrowRight } from 'lucide-react'

export default async function ProdutosPage() {
  const supabase = await createClient()
  const { data: produtos } = await supabase
    .from('produtos')
    .select('*, transformacoes(processo)')
    .order('created_at', { ascending: false })

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-500 mt-1">{produtos?.length ?? 0} cadastrados</p>
        </div>
        <Link href="/produtos/novo">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" /> Novo Produto
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Nome Técnico</TableHead>
              <TableHead>Nome de Uso</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Transformação</TableHead>
              <TableHead>Similaridade</TableHead>
              <TableHead>Qtd. Disponível</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!produtos || produtos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-12">
                  Nenhum produto cadastrado
                </TableCell>
              </TableRow>
            ) : (
              produtos.map((p) => (
                <TableRow key={p.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">{p.nome_tecnico}</TableCell>
                  <TableCell className="text-gray-500">{p.nome_uso ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">{p.categoria ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">
                    {(p.transformacoes as unknown as { processo: string } | null)?.processo ?? '—'}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {p.similaridade_percentual != null ? `${p.similaridade_percentual}%` : '—'}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {p.quantidade_disponivel_kg != null ? `${p.quantidade_disponivel_kg} kg` : '—'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/produtos/${p.id}`} className="inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

