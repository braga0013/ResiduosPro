import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, ArrowRight } from 'lucide-react'

const riscoColors: Record<string, string> = {
  baixo: 'bg-green-100 text-green-800',
  medio: 'bg-yellow-100 text-yellow-800',
  alto: 'bg-orange-100 text-orange-800',
  critico: 'bg-red-100 text-red-800',
}

export default async function AnalisesPage() {
  const supabase = await createClient()
  const { data: analises } = await supabase
    .from('analises_quimicas')
    .select('*, residuos(nome_tecnico)')
    .order('created_at', { ascending: false })

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Análises Químicas</h1>
          <p className="text-gray-500 mt-1">{analises?.length ?? 0} registradas</p>
        </div>
        <Link href="/analises/novo">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" /> Nova Análise
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Resíduo</TableHead>
              <TableHead>pH</TableHead>
              <TableHead>Densidade</TableHead>
              <TableHead>Risco</TableHead>
              <TableHead>Resultado</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead>Data</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!analises || analises.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-gray-400 py-12">
                  Nenhuma análise registrada
                </TableCell>
              </TableRow>
            ) : (
              analises.map((a) => (
                <TableRow key={a.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">
                    {(a.residuos as unknown as { nome_tecnico: string } | null)?.nome_tecnico ?? '—'}
                  </TableCell>
                  <TableCell className="text-gray-500">{a.ph ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">{a.densidade ?? '—'}</TableCell>
                  <TableCell>
                    {a.classificacao_risco ? (
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${riscoColors[a.classificacao_risco] ?? 'bg-gray-100 text-gray-700'}`}>
                        {a.classificacao_risco}
                      </span>
                    ) : '—'}
                  </TableCell>
                  <TableCell className="text-gray-500 max-w-[150px] truncate">{a.resultado ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">{a.responsavel ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">
                    {a.data_analise ? new Date(a.data_analise).toLocaleDateString('pt-BR') : '—'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/analises/${a.id}`} className="inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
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

