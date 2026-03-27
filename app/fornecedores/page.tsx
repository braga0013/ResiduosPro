import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, ArrowRight } from 'lucide-react'

export default async function FornecedoresPage() {
  const supabase = await createClient()
  const { data: fornecedores } = await supabase
    .from('fornecedores')
    .select('*')
    .order('razao_social')

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fornecedores</h1>
          <p className="text-gray-500 mt-1">{fornecedores?.length ?? 0} cadastrados</p>
        </div>
        <Link href="/fornecedores/novo">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" /> Novo Fornecedor
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Razão Social</TableHead>
              <TableHead>CNPJ</TableHead>
              <TableHead>Setor</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!fornecedores || fornecedores.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-12">
                  Nenhum fornecedor cadastrado
                </TableCell>
              </TableRow>
            ) : (
              fornecedores.map((f) => (
                <TableRow key={f.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">{f.razao_social}</TableCell>
                  <TableCell className="text-gray-500">{f.cnpj ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">{f.setor ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">{f.contato_nome ?? '—'}</TableCell>
                  <TableCell className="text-gray-500">{f.contato_email ?? '—'}</TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${f.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                      {f.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/fornecedores/${f.id}`} className="inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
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

