import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const answer = { answer: 'Se rechazó la compra.', transactionIds: ['TX002'], requiresHumanReview: true }
function ok() { return Response.json(answer) }
function send(text: string) {
  fireEvent.change(screen.getByRole('textbox'), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar pregunta' }))
}

it('abre con la primera cuenta, V3.2 y sugerencias editables', () => {
  render(<App />)
  expect(screen.getByLabelText('Cuenta de demostración')).toBe(screen.getByDisplayValue('DEMO-001'))
  expect(screen.getByDisplayValue(/V3.2/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /Compras en HEB/ }))
  expect(screen.getByDisplayValue('¿Cuánto gasté en HEB?')).toBeTruthy()
})

it('envía JSON, muestra la respuesta y conserva el identificador entre turnos', async () => {
  const fetch = vi.fn().mockImplementation(ok)
  vi.stubGlobal('fetch', fetch)
  render(<App />)
  send('  ¿Qué pasó?  ')
  expect(await screen.findByText(answer.answer)).toBeTruthy()
  expect(screen.getByText('TX002')).toBeTruthy()
  expect(screen.getByText('Requiere revisión humana')).toBeTruthy()
  const [url, options] = fetch.mock.calls[0]
  const body = JSON.parse(options.body)
  expect(url).toBe('/api/v3.2/assistant')
  expect(options.method).toBe('POST')
  expect(body).toEqual({ accountId: 'DEMO-001', conversationId: expect.any(String), question: '¿Qué pasó?' })
  send('¿Y el comercio?')
  await screen.findAllByText('¿Y el comercio?')
  expect(JSON.parse(fetch.mock.calls[1][1].body).conversationId).toBe(body.conversationId)
})

it.each([
  ['HTTP', () => Promise.resolve(new Response(null, { status: 502 })), /502/],
  ['red', () => Promise.reject(new TypeError('fetch failed')), /conexión/],
  ['contrato', () => Promise.resolve(Response.json({ answer: 7 })), /formato/],
] as const)('permite reintentar después de un error de %s', async (_, reply, detail) => {
  vi.stubGlobal('fetch', vi.fn().mockImplementationOnce(reply).mockImplementation(ok))
  render(<App />)
  send('Consulta')
  expect((await screen.findByRole('alert')).textContent).toMatch(detail)
  expect(screen.getByDisplayValue('Consulta')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Enviar pregunta' }))
  expect(await screen.findByText(answer.answer)).toBeTruthy()
})

it.each(['chat', 'cuenta', 'versión'])('aísla la respuesta pendiente al cambiar de %s', async change => {
  // La primera Promise ignora la cancelación a propósito para reproducir una respuesta tardía.
  let finish!: (response: Response) => void
  const fetch = vi.fn().mockImplementationOnce(() => new Promise<Response>(resolve => { finish = resolve }))
    .mockImplementation(ok)
  vi.stubGlobal('fetch', fetch)
  render(<App />)
  send('Primera pregunta')
  expect(screen.getByRole('status')).toBeTruthy()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Duplicado' } })
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })
  expect(fetch).toHaveBeenCalledTimes(1)
  if (change === 'chat') fireEvent.click(screen.getByRole('button', { name: 'Nueva conversación' }))
  if (change === 'cuenta') fireEvent.change(screen.getByLabelText('Cuenta de demostración'), { target: { value: 'DEMO-002' } })
  if (change === 'versión') fireEvent.change(screen.getByLabelText('Implementación de IA'), { target: { value: 'v1' } })
  const first = fetch.mock.calls[0][1]
  expect(first.signal.aborted).toBe(true)
  await act(async () => finish(ok()))
  expect(screen.queryByText(answer.answer)).toBeNull()
  expect(screen.queryByText('Primera pregunta')).toBeNull()
  send('Otra consulta')
  expect(await screen.findByText(answer.answer)).toBeTruthy()
  const [url, next] = fetch.mock.calls[1]
  expect(JSON.parse(next.body).conversationId).not.toBe(JSON.parse(first.body).conversationId)
  expect(JSON.parse(next.body).accountId).toBe(change === 'cuenta' ? 'DEMO-002' : 'DEMO-001')
  expect(url).toBe(change === 'versión' ? '/api/v1/assistant' : '/api/v3.2/assistant')
})
