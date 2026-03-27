import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trash2, FlaskConical, Zap, Package, Users, Truck, TrendingUp, AlertCircle } from 'lucide-react'

async function getMetrics() {
  const supabase = await createClient()

  const [
    { count: totalResiduos },
    { count: residuosPendentes },
    { count: totalAnalises },
    { count: totalTransformacoes },
    { count: totalProdutos },
    { count: totalClientes },
    { count: totalFornecedores },
  ] = await Promise.all([
    supabase.from('residuos').select('*', { count: 'exact', head: true }),
    supabase.from('residuos').select('*', { count: 'exact', head: true }).eq('status', 'pendente'),
    supabase.from('analises_quimicas').select('*', { count: 'exact', head: true }),
    supabase.from('transformacoes').select('*', { count: 'exact', head: true }),
    supabase.from('produtos').select('*', { count: 'exact', head: true }),
    supabase.from('clientes').select('*', { count: 'exact', head: true }),
    supabase.from('fornecedores').select('*', { count: 'exact', head: true }),
  ])

  const { data: ultimosResiduos } = await supabase
    .from('residuos')
    .select('id, nome_tecnico, status, quantidade_kg, created_at')
    .order('created_at', { ascending: false })
    .limit(5)

  const { data: transformacoesRecentes } = await supabase
    .from('transformacoes')
    .select('id, processo, status, aproveitamento_percentual')
    .order('created_at', { ascending: false })
    .limit(5)

  return {
    totalResiduos: totalResiduos ?? 0,
    residuosPendentes: residuosPendentes ?? 0,
    totalAnalises: totalAnalises ?? 0,
    totalTransformacoes: totalTransformacoes ?? 0,
    totalProdutos: totalProdutos ?? 0,
    totalClientes: totalClientes ?? 0,
    totalFornecedores: totalFornecedores ?? 0,
    ultimosResiduos: ultimosResiduos ?? [],
    transformacoesRecentes: transformacoesRecentes ?? [],
  }
}

const statusColors: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-800',
  em_analise: 'bg-blue-100 text-blue-800',
  aprovado: 'bg-green-100 text-green-800',
  rejeitado: 'bg-red-100 text-red-800',
  em_transformacao: 'bg-purple-100 text-purple-800',
  concluido: 'bg-gray-100 text-gray-800',
  em_andamento: 'bg-blue-100 text-blue-800',
}

export default async function DashboardPage() {
  const metrics = await getMetrics()

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Visão geral do sistema de gestão de resíduos</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Resíduos</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.totalResiduos}</p>
                {metrics.residuosPendentes > 0 && (
                  <p className="text-xs text-yellow-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {metrics.residuosPendentes} pendentes
                  </p>
                )}
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Trash2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Análises</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.totalAnalises}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <FlaskConical className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Transformações</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.totalTransformacoes}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Produtos</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.totalProdutos}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Clientes</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.totalClientes}</p>
              </div>
              <div className="bg-teal-100 p-3 rounded-full">
                <Users className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Fornecedores</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.totalFornecedores}</p>
              </div>
              <div className="bg-gray-100 p-3 rounded-full">
                <Truck className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Últimos Resíduos Cadastrados
            </CardTitle>
          </CardHeader>
          <CardContent>
            {metrics.ultimosResiduos.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum resíduo cadastrado</p>
            ) : (
              <div className="space-y-3">
                {metrics.ultimosResiduos.map((r) => (
                  <div key={r.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{r.nome_tecnico}</p>
                      <p className="text-xs text-gray-500">{r.quantidade_kg} kg</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[r.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Transformações Recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {metrics.transformacoesRecentes.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Nenhuma transformação registrada</p>
            ) : (
              <div className="space-y-3">
                {metrics.transformacoesRecentes.map((t) => (
                  <div key={t.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t.processo}</p>
                      {t.aproveitamento_percentual && (
                        <p className="text-xs text-gray-500">{t.aproveitamento_percentual}% aproveitamento</p>
                      )}
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[t.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

