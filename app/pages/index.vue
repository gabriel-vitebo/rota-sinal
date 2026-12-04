<script setup lang="ts">
import { fixtures, type Fixture } from '~/data/fixtures'

type DisplayResult = {
  orderStatus: string
  statusTone: Fixture['statusTone']
  deliveryForecast: string
  lastEvent: string
  recommendedAction: string
  rationale: string
  suggestedReply: string
  tool: string | null
  arguments: unknown
  queryResult: unknown
}

type TriageResponse = {
  tool: string | null
  arguments?: unknown
  result?: {
    found: boolean
    order?: { code: string; status: string; estimatedDeliveryDate: string }
    product?: { name: string; category: string; price: number; maxLaptopSizeInches: number | null; material: string; capacityLiters: number }
  }
  triage?: { action: string } | null
  reply: string
}

const actionLabels: Record<string, string> = {
  check_with_carrier: 'Verificar com a transportadora',
  monitor_delivery: 'Acompanhar a entrega',
}

function fromFixture(fixture: Fixture): DisplayResult {
  return {
    orderStatus: fixture.orderStatus,
    statusTone: fixture.statusTone,
    deliveryForecast: fixture.deliveryForecast,
    lastEvent: fixture.lastEvent,
    recommendedAction: fixture.recommendedAction,
    rationale: fixture.rationale,
    suggestedReply: fixture.suggestedReply,
    tool: 'consultarPedido (demonstração)',
    arguments: fixture.arguments,
    queryResult: fixture.returnExample,
  }
}

const selectedExampleId = ref(fixtures[0]!.id)
const report = ref(fixtures[0]!.report)
const result = ref<DisplayResult | null>(fromFixture(fixtures[0]!))
const isLoading = ref(false)
const errorMessage = ref('')
const copied = ref(false)
const copyError = ref('')
const activeFixture = computed(() => fixtures.find((fixture) => fixture.id === selectedExampleId.value) ?? null)

function selectExample(fixture: Fixture) {
  report.value = fixture.report
  selectedExampleId.value = fixture.id
  result.value = fromFixture(fixture)
  errorMessage.value = ''
  copied.value = false
  copyError.value = ''
}

function onReportInput() {
  selectedExampleId.value = ''
  result.value = null
  errorMessage.value = ''
  copied.value = false
  copyError.value = ''
}

async function analyzeReport() {
  errorMessage.value = ''
  copied.value = false
  copyError.value = ''
  selectedExampleId.value = ''
  isLoading.value = true

  try {
    const response = await $fetch<TriageResponse>('/api/triage', {
      method: 'POST',
      body: { message: report.value.trim() },
    })

    if (response.tool === null) {
      result.value = {
        orderStatus: 'Código necessário',
        statusTone: 'neutral',
        deliveryForecast: 'Não disponível',
        lastEvent: 'Não consultado',
        recommendedAction: 'Solicitar o número do pedido ao cliente',
        rationale: '',
        suggestedReply: response.reply,
        tool: null,
        arguments: null,
        queryResult: null,
      }
    } else {
      if (response.tool === 'lookupProduct') {
        const product = response.result?.product
        result.value = {
          orderStatus: product ? product.name : 'Produto não localizado',
          statusTone: product ? 'neutral' : 'danger',
          deliveryForecast: product ? product.category : 'Não disponível',
          lastEvent: product ? `Preço: R$ ${product.price.toFixed(2).replace('.', ',')}` : 'Nenhum produto encontrado',
          recommendedAction: 'Nenhuma ação operacional indicada',
          rationale: '',
          suggestedReply: response.reply,
          tool: response.tool,
          arguments: response.arguments,
          queryResult: response.result,
        }
        return
      }

      const order = response.result?.order
      const found = response.result?.found === true && Boolean(order)
      result.value = {
        orderStatus: !found ? 'Pedido não localizado' : order!.status === 'in_transit' ? 'Em trânsito' : 'Entregue',
        statusTone: !found ? 'danger' : order!.status === 'in_transit' ? 'warning' : 'success',
        deliveryForecast: found ? order!.estimatedDeliveryDate : 'Não disponível',
        lastEvent: found ? 'Consulte os detalhes da consulta para ver os dados retornados.' : 'Nenhum pedido encontrado',
        recommendedAction: response.triage?.action
          ? actionLabels[response.triage.action] ?? response.triage.action
          : 'Nenhuma ação operacional indicada',
        rationale: '',
        suggestedReply: response.reply,
        tool: response.tool,
        arguments: response.arguments,
        queryResult: response.result,
      }
    }
  } catch (error: unknown) {
    result.value = null
    errorMessage.value = error instanceof Error ? error.message : 'Ocorreu um erro ao analisar o relato. Tente novamente.'
  } finally {
    isLoading.value = false
  }
}

async function copyReply() {
  if (!result.value) return

  try {
    await navigator.clipboard.writeText(result.value.suggestedReply)
    copied.value = true
    window.setTimeout(() => { copied.value = false }, 1800)
  } catch {
    copyError.value = 'Não foi possível copiar automaticamente. Selecione e copie a resposta manualmente.'
  }
}

function toneClasses(tone: Fixture['statusTone']) {
  return {
    warning: 'bg-amber-50 text-amber-800 ring-amber-200',
    success: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
    danger: 'bg-rose-50 text-rose-800 ring-rose-200',
  }[tone]
}
</script>

<template>
  <div class="min-h-screen bg-[#f5f6f7] text-slate-900">
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div class="flex items-center gap-3">
          <div class="flex size-9 items-center justify-center rounded-md bg-blue-700 text-sm font-bold text-white" aria-hidden="true">TL</div>
          <div>
            <p class="text-sm font-semibold leading-5">Operações logísticas</p>
            <p class="text-xs text-slate-500">Ferramentas internas</p>
          </div>
        </div>
        <span class="hidden rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-flex">Ambiente de demonstração</span>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
      <div class="mb-6 border-b border-slate-200 pb-5">
        <p class="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">Atendimento · Triagem</p>
        <h1 class="text-2xl font-semibold tracking-tight text-slate-950 sm:text-[28px]">Painel de triagem logística</h1>
        <p class="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Consulte a situação de uma entrega e prepare o próximo retorno ao cliente.</p>
      </div>

      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
        <section class="rounded-lg border border-slate-200 bg-white shadow-sm" aria-labelledby="consult-title">
          <div class="border-b border-slate-200 px-5 py-4 sm:px-6">
            <h2 id="consult-title" class="text-base font-semibold">Relato do cliente</h2>
            <p class="mt-1 text-sm text-slate-500">Cole a mensagem recebida ou escolha um exemplo abaixo.</p>
          </div>
          <form class="p-5 sm:p-6" @submit.prevent="analyzeReport">
            <label for="customer-report" class="mb-2 block text-sm font-medium text-slate-800">Mensagem</label>
            <textarea
              id="customer-report"
              v-model="report"
              rows="5"
              maxlength="2000"
              placeholder="Ex.: Meu pedido está atrasado..."
              class="block w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm leading-6 text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              aria-describedby="free-text-note"
              @input="onReportInput"
            />
            <p id="free-text-note" class="mt-2 flex items-start gap-2 text-xs leading-5 text-slate-500">
              <span class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-600" aria-hidden="true">i</span>
              Envie o relato para consultar o pedido e preparar uma resposta.
            </p>

            <div class="mt-5 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <span class="text-xs text-slate-500">{{ report.length }}/2000 caracteres</span>
              <button
                type="submit"
                :disabled="isLoading || !report.trim()"
                class="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <svg v-if="isLoading" class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" /></svg>
                {{ isLoading ? 'Analisando…' : 'Analisar relato' }}
              </button>
            </div>
          </form>

          <div class="border-t border-slate-200 px-5 py-4 sm:px-6">
            <h3 class="text-xs font-semibold uppercase tracking-wide text-slate-600">Exemplos de demonstração</h3>
            <div class="mt-3 grid gap-2 sm:grid-cols-2">
              <button
                v-for="fixture in fixtures"
                :key="fixture.id"
                type="button"
                class="min-h-10 rounded-md border px-3 py-2 text-left text-xs font-medium leading-5 transition focus-visible:outline-blue-600"
                :class="selectedExampleId === fixture.id ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'"
                :aria-pressed="selectedExampleId === fixture.id"
                @click="selectExample(fixture)"
              >
                {{ fixture.label }}
              </button>
            </div>
          </div>
        </section>

        <section class="min-w-0 rounded-lg border border-slate-200 bg-white shadow-sm" aria-labelledby="result-title" aria-live="polite" :aria-busy="isLoading">
          <div class="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
            <div>
              <h2 id="result-title" class="text-base font-semibold">Resultado da triagem</h2>
              <p class="mt-1 text-sm text-slate-500">Resumo para apoiar a operação.</p>
            </div>
            <span class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
              <span class="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
              {{ activeFixture ? 'Dados de demonstração' : 'Consulta à API' }}
            </span>
          </div>

          <div v-if="isLoading" class="space-y-4 p-5 sm:p-6" role="status">
            <span class="sr-only">Carregando resultado</span>
            <div class="h-5 w-32 animate-pulse rounded bg-slate-200" />
            <div class="grid gap-3 sm:grid-cols-2"><div class="h-20 animate-pulse rounded-md bg-slate-100" /><div class="h-20 animate-pulse rounded-md bg-slate-100" /></div>
            <div class="h-28 animate-pulse rounded-md bg-slate-100" />
          </div>

          <div v-else-if="errorMessage" class="m-5 rounded-md border border-rose-200 bg-rose-50 p-4 sm:m-6" role="alert">
            <div class="flex gap-3">
              <svg class="mt-0.5 size-5 shrink-0 text-rose-700" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-11a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 7Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clip-rule="evenodd" /></svg>
              <div><h3 class="text-sm font-semibold text-rose-900">Não foi possível concluir a análise</h3><p class="mt-1 text-sm leading-6 text-rose-800">{{ errorMessage }}</p></div>
            </div>
          </div>

          <div v-else-if="result" class="divide-y divide-slate-200">
            <div class="px-5 py-5 sm:px-6">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <p class="text-xs font-medium uppercase tracking-wide text-slate-500">{{ result.tool === 'lookupProduct' ? 'Produto consultado' : 'Situação do pedido' }}</p>
                <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset" :class="toneClasses(result.statusTone)">{{ result.orderStatus }}</span>
              </div>
              <dl class="mt-5 grid gap-4 sm:grid-cols-2">
                <div><dt class="text-xs font-medium text-slate-500">{{ result.tool === 'lookupProduct' ? 'Categoria' : 'Previsão de entrega' }}</dt><dd class="mt-1.5 text-sm font-semibold leading-5 text-slate-900">{{ result.deliveryForecast }}</dd></div>
                <div><dt class="text-xs font-medium text-slate-500">{{ result.tool === 'lookupProduct' ? 'Preço' : 'Último evento logístico' }}</dt><dd class="mt-1.5 text-sm leading-5 text-slate-800">{{ result.lastEvent }}</dd></div>
              </dl>
            </div>

            <div v-if="result.tool !== 'lookupProduct'" class="px-5 py-5 sm:px-6">
                <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Ação para a operação</p>
              <p class="mt-2 text-sm font-semibold text-slate-900">{{ result.recommendedAction }}</p>
              <p class="mt-1.5 text-sm leading-6 text-slate-600">{{ result.rationale }}</p>
            </div>

            <div class="px-5 py-5 sm:px-6">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Resposta sugerida ao cliente</p>
                <button type="button" class="inline-flex min-h-8 items-center gap-1.5 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-blue-600" @click="copyReply">
                  <svg v-if="!copied" class="size-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 3.75A1.75 1.75 0 0 1 8.75 2h6.5A1.75 1.75 0 0 1 17 3.75v8.5A1.75 1.75 0 0 1 15.25 14h-6.5A1.75 1.75 0 0 1 7 12.25v-8.5Z" /><path d="M4.75 6A1.75 1.75 0 0 0 3 7.75v8.5A1.75 1.75 0 0 0 4.75 18h6.5A1.75 1.75 0 0 0 13 16.25V16h-4.25A3.75 3.75 0 0 1 5 12.25V6h-.25Z" /></svg>
                  <svg v-else class="size-3.5 text-emerald-700" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.2 7.26a1 1 0 0 1-1.42.003l-3.8-3.78a1 1 0 0 1 1.41-1.42l3.09 3.07 6.5-6.55a1 1 0 0 1 1.414.003Z" clip-rule="evenodd" /></svg>
                  {{ copied ? 'Copiado' : 'Copiar resposta' }}
                </button>
              </div>
              <blockquote class="mt-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700">{{ result.suggestedReply }}</blockquote>
              <p v-if="copyError" class="mt-2 text-xs text-rose-700" role="alert">{{ copyError }}</p>
            </div>

            <details class="group px-5 py-4 sm:px-6">
              <summary class="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 rounded text-sm font-semibold text-slate-700 marker:content-none focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden">
                <span>Detalhes da consulta</span>
                <svg class="size-4 text-slate-500 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5.22 7.22a.75.75 0 0 1 1.06 0L10 10.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.28a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
              </summary>
              <div class="mt-4 space-y-4">
                <div>
                  <p class="mb-1.5 text-xs font-medium text-slate-500">Ferramenta · {{ result.tool ?? 'nenhuma ferramenta solicitada' }} · argumentos</p>
                  <pre class="overflow-x-auto rounded-md bg-slate-950 p-3 text-xs leading-5 text-slate-100"><code>{{ JSON.stringify(result.arguments, null, 2) }}</code></pre>
                </div>
                <div>
                  <p class="mb-1.5 text-xs font-medium text-slate-500">Resultado da consulta</p>
                  <pre class="overflow-x-auto rounded-md bg-slate-950 p-3 text-xs leading-5 text-slate-100"><code>{{ JSON.stringify(result.queryResult, null, 2) }}</code></pre>
                </div>
              </div>
            </details>
          </div>

          <div v-else class="p-8 text-center sm:p-12">
            <div class="mx-auto flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-500" aria-hidden="true">
              <svg class="size-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 3.45 9.78l3.64 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.64A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" clip-rule="evenodd" /></svg>
            </div>
            <p class="mt-3 text-sm font-medium text-slate-800">Aguardando um relato</p>
            <p class="mt-1 text-sm text-slate-500">Escolha um exemplo para visualizar um resultado.</p>
          </div>
        </section>
      </div>
      <p class="mt-5 text-xs leading-5 text-slate-500">Os dados e resultados desta tela são fictícios e servem somente para demonstrar a interface.</p>
    </main>
  </div>
</template>
