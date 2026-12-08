// "as const" conserva los literales. La unión Version solo admite las seis claves del controlador.
export const implementations = {
  v1: 'Tool calling',
  v2: 'Memoria conversacional',
  v3: 'RAG manual',
  'v3.1': 'RAG con advisor',
  'v3.2': 'RAG con herramientas',
  v5: 'Observabilidad',
} as const
export type Version = keyof typeof implementations
export type Account = 'DEMO-001' | 'DEMO-002'

// Equivalentes estructurales de los records Java. TypeScript comprueba el código
// al compilar, pero estas interfaces desaparecen al ejecutar JavaScript.
export interface AssistantRequest {
  accountId: Account
  conversationId: string
  question: string
}
export interface Answer {
  answer: string
  transactionIds: string[]
  requiresHumanReview: boolean
}

// El discriminante role permite acceder a la respuesta solo en la rama del asistente.
export type Message =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; result: Answer }
