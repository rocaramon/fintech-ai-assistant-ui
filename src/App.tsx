import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from './components/Icon'
import { Welcome } from './components/Welcome'
import { ask } from './services/assistant'
import { implementations, type Account, type Message, type Version } from './types/assistant'

export default function App() {
  const [account, setAccount] = useState<Account>('DEMO-001')
  const [version, setVersion] = useState<Version>('v3.2')
  const [conversationId, setConversationId] = useState(() => crypto.randomUUID())

  // Cambiar la key desmonta el chat anterior. React crea estado local nuevo
  // incluso si volvemos a elegir una cuenta que ya habíamos consultado.
  function newChat() { setConversationId(crypto.randomUUID()) }

  return <div className="app">
    <aside>
      <div className="brand"><span className="brandmark"><Icon name="bank" size={23} /></span>Fintech AI Assistant</div>
      <div className="settings"><h2>Configuración</h2>
        <label>Cuenta de demostración
          <span className="select"><Icon name="wallet" /><select value={account} onChange={e => {
            setAccount(e.target.value as Account)
            newChat()
          }}><option>DEMO-001</option><option>DEMO-002</option></select><Icon name="chevron" size={14} /></span>
        </label>
        <label>Implementación de IA
          <span className="select"><Icon name="layers" /><select value={version} onChange={e => {
            setVersion(e.target.value as Version)
            newChat()
          }}>{Object.entries(implementations).map(([key, name]) =>
            <option value={key} key={key}>{key.toUpperCase()} · {name}</option>)}</select><Icon name="chevron" size={14} /></span>
        </label>
        <button className="new" onClick={newChat}><Icon name="new" />Nueva conversación</button>
      </div>
      <div className="account-card"><div className="card-art" aria-hidden="true" /><Icon name="wallet" size={22} />
        <span>Cuenta de demostración</span><strong>{account}</strong><small>MXN</small></div>
    </aside>
    <main><header><span><Icon name="chat" /> Conversación</span><span className="demo"><i />Entorno demo</span></header>
      <Chat key={conversationId} account={account} version={version} conversationId={conversationId} />
    </main>
  </div>
}

interface ChatProps { account: Account; version: Version; conversationId: string }

function Chat({ account, version, conversationId }: ChatProps) {
  // useState infiere string a partir de ''. El genérico Message[] describe
  // qué elementos podrá contener la lista aunque empiece vacía.
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const history = useRef<HTMLDivElement>(null)

  // Sincronizamos recursos externos a React: petición HTTP y posición del DOM.
  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight
  }, [messages, loading, error])

  async function send(event: FormEvent) {
    event.preventDefault()
    const question = draft.trim()
    if (!question || active.current) return
    // La ref cambia de inmediato, antes del siguiente render. Bloquea un doble envío.
    const controller = new AbortController()
    active.current = controller
    setError('')
    setLoading(true)
    setDraft('')
    // Cada actualización crea otro arreglo. Mutar el anterior con push no
    // comunica a React que debe volver a calcular el JSX.
    setMessages(previous => [...previous, { id: crypto.randomUUID(), role: 'user', text: question }])
    try {
      const result = await ask(version, { accountId: account, conversationId, question }, controller.signal)
      if (!controller.signal.aborted) {
        setMessages(previous => [...previous, { id: crypto.randomUUID(), role: 'assistant', result }])
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const detail = cause instanceof Error && !(cause instanceof TypeError) ? cause.message : 'Comprueba la conexión con el backend.'
        setError('No se pudo obtener una respuesta. ' + detail)
        setDraft(current => current || question)
      }
    } finally {
      active.current = null
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  return <>
    <div className="scroll" ref={history}><div className="content">
      {messages.length === 0 ? <Welcome onChoose={question => { setDraft(question); input.current?.focus() }} /> :
        <div role="log" aria-label="Historial de mensajes">
          {messages.map(message => <article key={message.id} className={'message ' + message.role}>
            <b>{message.role === 'user' ? 'Tú' : 'Fintech AI Assistant'}</b>
            {message.role === 'user' ? <p>{message.text}</p> : <>
              <p>{message.result.answer}</p>
              <div className="tags">{message.result.transactionIds.map(id => <code key={id}>{id}</code>)}
                {message.result.requiresHumanReview && <strong>Requiere revisión humana</strong>}</div>
            </>}
          </article>)}
        </div>}
      {loading && <p role="status">Consultando tus movimientos…</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div></div>
    <div className="composer"><form onSubmit={send}>
      {/* Formulario controlado: cada edición actualiza draft y React refleja ese valor en el DOM. */}
      <textarea ref={input} aria-label="Pregunta" placeholder="Escribe tu pregunta…" value={draft} maxLength={4000}
        onChange={e => setDraft(e.target.value)} onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            e.currentTarget.form?.requestSubmit()
          }
        }} />
      <div className="actions"><span><Icon name="layers" size={14} />{version.toUpperCase()}</span>
        <button aria-label="Enviar pregunta" disabled={loading || !draft.trim()}><Icon name="send" size={20} /></button></div>
    </form><small>Enter para enviar <span>·</span> Shift + Enter para una nueva línea</small></div>
  </>
}
