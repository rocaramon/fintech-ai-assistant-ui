import { Icon, type IconName } from './Icon'

const suggestions: { icon: IconName; title: string; question: string }[] = [
  { icon: 'bag', title: 'Compras en HEB', question: '¿Cuánto gasté en HEB?' },
  { icon: 'cart', title: 'Compras en Costco', question: '¿Cuál fue mi última compra en Costco?' },
  { icon: 'transfer', title: 'Transferencias SPEI', question: '¿Qué transferencias SPEI he recibido?' },
  { icon: 'shield', title: 'Movimientos rechazados', question: '¿Por qué se rechazó mi última compra?' },
]

// Las props son entradas de solo lectura. El hijo comunica la selección mediante
// una función del padre, como una salida de Angular expresada en JavaScript.
export function Welcome({ onChoose }: { onChoose: (question: string) => void }) {
  return <>
    <div className="welcome">
      <div className="emblem" aria-hidden="true"><i /><i /><span><Icon name="spark" size={36} /></span></div>
      <h1>¿Qué te gustaría consultar?</h1>
      <p>Explora tus compras, transferencias y movimientos con tu asistente financiero.</p>
    </div>
    <section aria-label="Consultas sugeridas"><h2>Consultas sugeridas</h2>
      <div className="suggestions">{suggestions.map(item =>
        <button key={item.title} className="suggestion" onClick={() => onChoose(item.question)}>
          <span className={'tile ' + item.icon}><Icon name={item.icon} size={20} /></span>
          <strong>{item.title}</strong><span className="question">{item.question}</span>
          <span className="corner"><Icon name="arrow" size={15} /></span>
        </button>)}</div>
    </section>
  </>
}
