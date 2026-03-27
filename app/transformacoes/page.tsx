import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, ArrowRight } from 'lucide-react'

const statusColors: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-800',
  em_andamento: 'bg-blue-100 text-blue-800',
  concluido: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-800',
}

export default async function TransformacoesPage() {
  const supabase = await createClient()
  const { data: transformacoes } = await supabase
    .from('transformacoes')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transformações</h1>
          <p className="text-gray-500 mt-1">{transformacoes?.length ?? 0} registradas</p>
        </div>
        <Link href="/transformacoes/novo">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" /> Nova Transformação
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Processo</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead>Data Início</TableHead>
              <TableHead>Data Conclusão</TableHead>
              <TableHead>Aproveitamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!transformacoes || transformacoes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-12">
                  Nenhuma transformação registrada
                </TableCell>
              </TableRow>
            ) : (
              transformacoes.map((t) => (
                <TableRow key={t.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">{t.processo}</TableCell>
                  <TableCell className="text-gray-500">{t.responsavel ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">
                    {t.data_inicio ? new Date(t.data_inicio).toLocaleDateString('pt-BR') : '—'}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {t.data_conclusao ? new Date(t.data_conclusao).toLocaleDateString('pt-BR') : '—'}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {t.aproveitamento_percentual != null ? `${t.aproveitamento_percentual}%` : '—'}
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[t.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {t.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/transformacoes/${t.id}`} className="inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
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

