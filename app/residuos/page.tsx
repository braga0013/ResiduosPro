import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, ArrowRight } from 'lucide-react'
import { ResiduosFiltros } from './filtros'

const statusColors: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-800',
  em_analise: 'bg-blue-100 text-blue-800',
  aprovado: 'bg-green-100 text-green-800',
  rejeitado: 'bg-red-100 text-red-800',
  em_transformacao: 'bg-purple-100 text-purple-800',
  concluido: 'bg-gray-100 text-gray-800',
}

export default async function ResiduosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>
}) {
  const { status, q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('residuos')
    .select(`
      id, nome_tecnico, nome_popular, data_entrada,
      quantidade_kg, unidade, status, localizacao,
      fornecedores ( razao_social )
    `)
    .order('created_at', { ascending: false })

  if (status && status !== 'todos') {
    query = query.eq('status', status)
  }
  if (q) {
    query = query.or(`nome_tecnico.ilike.%${q}%,nome_popular.ilike.%${q}%`)
  }

  const { data: residuos, error } = await query

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resíduos</h1>
          <p className="text-gray-500 mt-1">{residuos?.length ?? 0} registros encontrados</p>
        </div>
        <Link href="/residuos/novo">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            Novo Resíduo
          </Button>
        </Link>
      </div>

      <ResiduosFiltros statusAtual={status} buscaAtual={q} />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
          Erro ao carregar dados: {error.message}
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Nome Técnico</TableHead>
              <TableHead>Nome Popular</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Quantidade</TableHead>
              <TableHead>Localização</TableHead>
              <TableHead>Data Entrada</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!residuos || residuos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-gray-400 py-12">
                  Nenhum resíduo encontrado
                </TableCell>
              </TableRow>
            ) : (
              residuos.map((r) => (
                <TableRow key={r.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">{r.nome_tecnico}</TableCell>
                  <TableCell className="text-gray-500">{r.nome_popular ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">
                    {(r.fornecedores as unknown as { razao_social: string } | null)?.razao_social ?? '—'}
                  </TableCell>
                  <TableCell>
                    {r.quantidade_kg} {r.unidade}
                  </TableCell>
                  <TableCell className="text-gray-500">{r.localizacao ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">
                    {r.data_entrada
                      ? new Date(r.data_entrada).toLocaleDateString('pt-BR')
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[r.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {r.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/residuos/${r.id}`} className="inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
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

