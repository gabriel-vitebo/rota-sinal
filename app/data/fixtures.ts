export type Fixture = {
  id: string
  label: string
  report: string
}

export const fixtures: Fixture[] = [
  { id: 'last-event', label: 'Última movimentação', report: 'Qual foi a última movimentação do PED-1042?' },
  { id: 'delay-reason', label: 'Motivo do atraso', report: 'Por que o PED-1042 atrasou?' },
  { id: 'new-forecast', label: 'Nova previsão', report: 'Tem uma nova previsão para o PED-1042?' },
  { id: 'tracking', label: 'Problema no rastreio', report: 'Meu pedido PED-1042 não aparece no rastreio.' },
  { id: 'not-found', label: 'Código inexistente', report: 'Onde está o pedido PED-9999?' },
  { id: 'no-code', label: 'Relato sem código', report: 'Minha encomenda está atrasada. Pode verificar?' },
]
