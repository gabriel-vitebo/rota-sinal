export type Fixture = {
  id: string
  label: string
  report: string
  arguments: { codigoPedido: string }
  orderStatus: string
  statusTone: 'warning' | 'success' | 'neutral' | 'danger'
  deliveryForecast: string
  lastEvent: string
  recommendedAction: string
  rationale: string
  suggestedReply: string
  returnExample: Record<string, string | null>
}

export const fixtures: Fixture[] = [
  {
    id: 'atrasado',
    label: 'Pedido atrasado',
    report: 'Meu pedido PED-1042 era para chegar ontem',
    arguments: { codigoPedido: 'PED-1042' },
    orderStatus: 'Atrasado',
    statusTone: 'warning',
    deliveryForecast: 'Hoje, até às 20h',
    lastEvent: 'Saiu para transferência — São Paulo, SP · ontem, 22:18',
    recommendedAction: 'Acompanhar a próxima atualização da transportadora',
    rationale: 'O prazo original venceu e o pedido está em transferência, sem registro de tentativa de entrega.',
    suggestedReply: 'Olá! Verificamos o pedido PED-1042 e ele está em transferência. A previsão atualizada é hoje, até às 20h. Vamos acompanhar a entrega por aqui.',
    returnExample: { codigoPedido: 'PED-1042', situacao: 'Atrasado', previsaoEntrega: 'Hoje, até às 20h', ultimoEvento: 'Saiu para transferência — São Paulo, SP · ontem, 22:18' },
  },
  {
    id: 'no-prazo',
    label: 'Pedido dentro do prazo',
    report: 'Oi, queria saber se o pedido PED-2088 ainda chega esta semana',
    arguments: { codigoPedido: 'PED-2088' },
    orderStatus: 'Em trânsito',
    statusTone: 'success',
    deliveryForecast: 'Até 6 de dezembro',
    lastEvent: 'Objeto encaminhado — Campinas, SP · hoje, 08:42',
    recommendedAction: 'Manter acompanhamento normal',
    rationale: 'A movimentação logística está recente e a previsão permanece dentro do prazo informado.',
    suggestedReply: 'Olá! O pedido PED-2088 está em trânsito e segue dentro do prazo. A previsão de entrega é até 6 de dezembro.',
    returnExample: { codigoPedido: 'PED-2088', situacao: 'Em trânsito', previsaoEntrega: 'Até 6 de dezembro', ultimoEvento: 'Objeto encaminhado — Campinas, SP · hoje, 08:42' },
  },
  {
    id: 'entregue',
    label: 'Pedido consta como entregue',
    report: 'Não recebi o pedido PED-3310, mas no site diz que entregaram',
    arguments: { codigoPedido: 'PED-3310' },
    orderStatus: 'Entregue',
    statusTone: 'neutral',
    deliveryForecast: 'Entregue em 2 de dezembro, às 16:31',
    lastEvent: 'Entrega confirmada — portaria · 2 de dezembro, 16:31',
    recommendedAction: 'Confirmar recebimento com portaria ou vizinhos',
    rationale: 'O registro de entrega informa recebimento na portaria. Se o pacote não for localizado, abrir uma apuração.',
    suggestedReply: 'Olá! O pedido PED-3310 consta como entregue na portaria em 2 de dezembro, às 16h31. Você consegue confirmar com a portaria ou com algum vizinho? Se não localizar, podemos abrir uma apuração.',
    returnExample: { codigoPedido: 'PED-3310', situacao: 'Entregue', previsaoEntrega: null, ultimoEvento: 'Entrega confirmada — portaria · 2 de dezembro, 16:31' },
  },
  {
    id: 'inexistente',
    label: 'Código não localizado',
    report: 'Podem verificar o pedido PED-9999 para mim?',
    arguments: { codigoPedido: 'PED-9999' },
    orderStatus: 'Pedido não localizado',
    statusTone: 'danger',
    deliveryForecast: 'Não disponível',
    lastEvent: 'Nenhum evento encontrado',
    recommendedAction: 'Confirmar o código informado com o cliente',
    rationale: 'A consulta de demonstração não encontrou um pedido com este código.',
    suggestedReply: 'Olá! Não localizamos o pedido PED-9999 com esse código. Você pode conferir se ele está correto ou nos enviar o número que aparece na confirmação da compra?',
    returnExample: { codigoPedido: 'PED-9999', situacao: 'Não localizado', previsaoEntrega: null, ultimoEvento: null },
  },
  {
    id: 'sem-codigo',
    label: 'Relato sem código',
    report: 'Minha encomenda está demorando e não sei onde acompanhar',
    arguments: { codigoPedido: '' },
    orderStatus: 'Código necessário',
    statusTone: 'neutral',
    deliveryForecast: 'Não disponível',
    lastEvent: 'Não consultado',
    recommendedAction: 'Solicitar o número do pedido ao cliente',
    rationale: 'Sem um código, não há como identificar qual entrega deve ser consultada.',
    suggestedReply: 'Olá! Posso ajudar a verificar sua entrega. Você poderia nos informar o número do pedido que aparece na confirmação da compra?',
    returnExample: { codigoPedido: null, situacao: 'Código necessário', previsaoEntrega: null, ultimoEvento: null },
  },
]
