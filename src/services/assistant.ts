import type { Answer, AssistantRequest, Version } from '../types/assistant'

export async function ask(version: Version, request: AssistantRequest, signal: AbortSignal): Promise<Answer> {
  // fetch devuelve una Promise. await suspende esta función mientras React sigue atendiendo eventos.
  const response = await fetch(`/api/${version}/assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  // fetch rechaza fallos de red, pero resuelve incluso ante un 502 de Spring.
  if (!response.ok) throw new Error(`El servicio respondió con HTTP ${response.status}.`)
  const data: unknown = await response.json()
  if (typeof data !== 'object' || data === null ||
      !('answer' in data) || typeof data.answer !== 'string' ||
      !('transactionIds' in data) || !Array.isArray(data.transactionIds) ||
      !data.transactionIds.every((id: unknown) => typeof id === 'string') ||
      !('requiresHumanReview' in data) || typeof data.requiresHumanReview !== 'boolean') {
    throw new Error('La respuesta del servicio tiene un formato inesperado.')
  }
  return { answer: data.answer, transactionIds: data.transactionIds, requiresHumanReview: data.requiresHumanReview }
}
