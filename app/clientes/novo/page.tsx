import { ClienteForm } from './form'

export default function NovoClientePage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Novo Cliente</h1>
        <p className="text-gray-500 mt-1">Cadastre um novo cliente</p>
      </div>
      <ClienteForm />
    </div>
  )
}

