# Fintech AI Assistant UI

[English](README.md) | **Español**

**Construyendo un frontend bancario conversacional con React y TypeScript**

![React 19](https://img.shields.io/badge/React-19-0891b2) ![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-2563eb) ![Vite 7](https://img.shields.io/badge/Vite-7-7c3aed) ![Vitest 4](https://img.shields.io/badge/Vitest-4-16a34a) ![Spring Boot API](https://img.shields.io/badge/Backend-Spring%20Boot-16a34a)

[Fintech AI Assistant](https://github.com/rocaramon/fintech-ai-assistant) construye una API REST bancaria con inteligencia artificial utilizando Java y Spring AI. Este proyecto complementario convierte esa API en un frontend conversacional funcional.

Es un laboratorio práctico de 60 minutos dirigido a desarrolladores Java. En lugar de comenzar con un curso exhaustivo de React, sigue una pregunta bancaria desde la interacción del usuario hasta una petición HTTP tipada y su respuesta en pantalla. Aprende el conjunto reducido de conceptos que permite comprender la mayor parte de la aplicación.

## Una conversación con el banco

Comienza con DEMO-001 y V3.2 (RAG mediante herramientas). Selecciona una pregunta sugerida, edítala y pulsa Enter.

| Prueba preguntando | Comportamiento esperado |
|---|---|
| ¿Cuál fue mi última compra en HEB? | Muestra la respuesta y la transacción correspondiente, TX001 ($225 MXN). |
| ¿Cuál fue mi última compra en Costco? | Muestra la última compra en Costco ($2,100.50 MXN). |
| ¿Y la anterior? | Conserva el identificador de conversación para que el backend pueda resolver la continuación ($2,122.43 MXN). |
| ¿Qué pasó con la compra TX002? | Muestra la compra rechazada en Amazon ($980.90 MXN, E001). |
| ¿Cuánto cuesta enviar un SPEI? | Consulta la política ficticia del banco ($5 MXN por envío completado). |

Son ejemplos de respuestas esperadas basadas en datos sintéticos, no resultados garantizados del modelo. La interfaz está en español y consulta el backend real; la aplicación en ejecución no utiliza respuestas de IA simuladas.

El chat también muestra las transacciones citadas, el aviso de revisión humana cuando lo devuelve la API, los estados de carga y error, la selección de cuenta y la opción de iniciar otra conversación.

## Arquitectura

![Arquitectura ilustrada del frontend bancario](docs/diagrams/architecture-overview-es.svg)

*Interfaz ilustrativa y respuesta esperada basada en datos sintéticos. No es una captura de ejecución.*

React controla la presentación, el estado del formulario y el historial visible. TypeScript define los contratos de datos. Vite proporciona el servidor de desarrollo, el proxy de la API y la compilación de producción. Java controla la consulta de movimientos, la recuperación de políticas y la orquestación del modelo. El frontend no duplica el procesamiento financiero ni la lógica de negocio.

Las seis implementaciones seleccionables corresponden a endpoints REST reales:

| Implementación | POST |
|---|---|
| V1 · Tool Calling | `/api/v1/assistant` |
| V2 · Memoria conversacional | `/api/v2/assistant` |
| V3 · RAG manual | `/api/v3/assistant` |
| V3.1 · RAG con advisor | `/api/v3.1/assistant` |
| V3.2 · RAG mediante herramientas (predeterminada) | `/api/v3.2/assistant` |
| V5 · Observabilidad | `/api/v5/assistant` |

V4 y V4.1 del backend son hitos de evaluación, no endpoints HTTP.

## Ruta de aprendizaje · Follow along

Abre la [guía práctica de 60 minutos](docs/tutorial/follow-along.es.md) para consultar la secuencia completa de ejercicios. Las siete unidades siguientes son un mapa de los conceptos esenciales, no cursos independientes.

### Etapa 1 · Comprender el frontend

#### Unidad 01 · TypeScript y contratos de datos · 8 min
*Definir qué datos cruzan la frontera entre frontend y backend.*

```ts
export interface AssistantRequest {
  accountId: Account
  conversationId: string
  question: string
}
export type Account = 'DEMO-001' | 'DEMO-002'
```

Piensa en la interfaz como el contrato estructural de un DTO o record de Java. TypeScript lo comprueba antes de la ejecución, pero sus interfaces desaparecen del JavaScript generado. El tipo unión limita los valores permitidos de la cuenta durante la comprobación de tipos.

**Experimenta:** inicializa temporalmente la versión con `'v4'` y ejecuta `npm run typecheck`. ¿Por qué se rechaza?

[Contratos de datos](src/types/assistant.ts)

#### Unidad 02 · Componentes y JSX · 7 min
*Construir una pantalla mediante funciones.*

```tsx
function Saldo({ importe }: { importe: number }) {
  return <h1>Saldo: {importe}</h1>
}
```

Este componente ilustrativo muestra cómo JSX combina marcado y expresiones. En la aplicación real, `Welcome` genera botones de preguntas sugeridas mediante `map`, conceptualmente parecido a transformar una colección con Streams de Java.

**Experimenta:** cambia el título de la tarjeta HEB y observa cómo Vite actualiza la página.

[Punto de entrada](src/main.tsx) · [Componente Welcome](src/components/Welcome.tsx)

#### Unidad 03 · Props y estado · 9 min
*Actualizar la pantalla sin manipular el DOM.*

```tsx
const [draft, setDraft] = useState('')
```

`useState` devuelve el valor actual y su setter. Al llamar a `setDraft(question)`, React programa un nuevo renderizado; una asignación a una variable normal no lo solicita. React reconcilia el resultado y actualiza el DOM donde corresponde.

Las props son entradas que proporciona un componente padre. En este proyecto, `Chat` entrega a `Welcome` el callback `onChoose`, de modo que el hijo puede solicitar que se actualice el borrador sin administrar el estado del padre. En Angular, puedes relacionarlo con las entradas y salidas de un componente.

**Experimenta:** cambia la cuenta inicial a DEMO-002. Observa cómo el selector y la tarjeta reflejan el mismo estado. Abre otra conversación e inspecciona cómo el cambio de `key` reinicia el chat.

[App y Chat](src/App.tsx) · [Welcome](src/components/Welcome.tsx)

#### Unidad 04 · Eventos y formularios controlados · 8 min
*Conectar las acciones del usuario con la aplicación.*

```tsx
<textarea value={draft} onChange={e => setDraft(e.target.value)} />
```

Este fragmento simplificado ilustra un campo controlado: el estado proporciona el valor y los eventos lo actualizan. El formulario invoca `send` al enviarse, en lugar de navegar a otra página.

**Experimenta:** selecciona la sugerencia HEB, edita la pregunta y envíala.

[Formulario y eventos](src/App.tsx)

### Etapa 2 · Integrar, validar y diagnosticar

#### Unidad 05 · Integración REST · 10 min
*Enviar la pregunta y mostrar su respuesta.*

```ts
const response = await fetch(`/api/${version}/assistant`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(request),
  signal,
})
```

La petición contiene `accountId`, `conversationId` y `question`. La respuesta contiene `answer`, `transactionIds` y `requiresHumanReview`. El servicio comprueba el estado HTTP y valida la estructura real del JSON, porque una interfaz de TypeScript no puede validar por sí sola los datos de red.

**Experimenta:** inspecciona la petición y la respuesta en la pestaña Red del navegador. Envía una segunda pregunta y compara el identificador de conversación.

[Servicio HTTP](src/services/assistant.ts) · [Proxy de Vite](vite.config.ts)

#### Unidad 06 · Renderizado condicional y manejo de errores · 10 min
*Resolver algo más que el camino exitoso.*

```tsx
{loading && <p role="status">Consultando tus movimientos…</p>}
```

El JSX refleja el estado actual. El chat agrega mensajes creando un arreglo nuevo, no mutando el estado existente. Una referencia evita envíos duplicados; la limpieza de un efecto cancela la petición pendiente al desmontar el chat anterior. La comprobación de cancelación evita que una respuesta tardía aparezca en la nueva conversación.

**Experimenta:** activa el modo sin conexión del navegador y envía una pregunta. Recupera la conexión y reintenta. Cambia de cuenta o abre otra conversación mientras hay una petición pendiente.

[Estado y limpieza del chat](src/App.tsx) · [Validación de respuestas](src/services/assistant.ts)

#### Unidad 07 · Pruebas automatizadas de frontend · 8 min
*Verificar el comportamiento sin invocar un modelo.*

Vitest y React Testing Library renderizan la aplicación en jsdom, simulan interacciones del usuario y sustituyen `fetch`. Las pruebas cubren valores iniciales, sugerencias, payloads REST, continuidad de conversación, errores HTTP/de red/de contrato y aislamiento de respuestas tardías al cambiar de chat, cuenta o versión.

**Experimenta:** cambia únicamente el identificador de transacción simulado de TX002 a TX099 y observa cómo falla la aserción. Restablece el dato y ejecuta la suite.

[Pruebas de interacción](src/App.test.tsx)

## Modelo mental para desarrolladores Java

| Concepto conocido de Java o Angular | Equivalencia en frontend |
|---|---|
| DTO / record | Interfaz TypeScript (contrato estructural en compilación) |
| Argumento de método / entrada Angular | Prop de React |
| Salida de Angular | Prop con callback |
| Actualización de estado y detección de cambios | Setter de `useState` y renderizado de React |
| Stream `map` de Java | `map` de arreglos JavaScript |
| Cliente HTTP | Fetch API |
| `pom.xml` y dependencias de Maven | `package.json` y npm |
| Compilador Java | Compilador TypeScript para comprobar tipos |
| Empaquetado Maven + servidor local | Build y servidor de desarrollo de Vite |
| JUnit | Vitest, con React Testing Library para interacciones de interfaz |

Son puentes conceptuales, no equivalencias exactas. En particular, Vite no administra dependencias; eso corresponde a npm. El build ejecuta primero la comprobación de tipos de TypeScript y después Vite empaqueta la aplicación.

## Organización del repositorio

```text
fintech-ai-assistant-ui/
├── README.md / README.es.md
├── package.json / package-lock.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── docs/
│   ├── diagrams/     architecture-overview-en.svg / architecture-overview-es.svg
│   └── tutorial/     follow-along.md / follow-along.es.md
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── App.test.tsx
    ├── components/       Welcome.tsx, Icon.tsx
    ├── types/            assistant.ts
    ├── services/         assistant.ts
    └── styles.css
```

## Inicio rápido

Instala Git, Node.js 24 LTS (el proyecto requiere Node.js 22.12 o posterior) y npm. Arranca Spring Boot y el modelo seleccionado siguiendo la [guía del backend](https://github.com/rocaramon/fintech-ai-assistant/blob/main/README.es.md). El backend escucha en el puerto 8080.

```bash
git clone https://github.com/rocaramon/fintech-ai-assistant-ui.git
cd fintech-ai-assistant-ui
npm ci
npm run dev
```

Abre la dirección que imprima Vite, normalmente http://localhost:5173. Pulsa Enter para enviar y Shift+Enter para insertar una nueva línea.

El proxy de desarrollo redirige `/api` a `http://localhost:8080`, evitando modificar la configuración CORS del backend para este entorno local.

## Validación y compilación

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

La compilación de producción genera archivos estáticos en `dist/`. El servidor productivo debe publicar esos archivos y proporcionar una ruta para `/api` hacia Spring Boot (o configurar la aplicación para utilizar un origen de API apropiado). El proxy de desarrollo de Vite no es una solución de despliegue productivo.

## Alcance y limitaciones

- Demo de solo lectura con dos cuentas ficticias en MXN; no es una aplicación bancaria productiva.
- El historial vive en el estado local del componente y se reinicia al recargar, cambiar cuenta o versión, o abrir otra conversación. La memoria conversacional corresponde al backend; V1 no la utiliza.
- Cancelar una petición HTTP interrumpe la espera del cliente; la inferencia del backend puede continuar.
- Las pruebas automatizadas de frontend simulan respuestas HTTP y no evalúan la exactitud del LLM.
- Autenticación, historial persistente y despliegue productivo quedan deliberadamente fuera del laboratorio.

[Guía Follow along](docs/tutorial/follow-along.es.md) · [Proyecto backend](https://github.com/rocaramon/fintech-ai-assistant/blob/main/README.es.md) · [Pruebas frontend](src/App.test.tsx)

## Proyectos relacionados

| Proyecto | Responsabilidad |
|---|---|
| [Fintech AI Assistant](https://github.com/rocaramon/fintech-ai-assistant/blob/main/README.es.md) | Backend Java + Spring AI: Tool Calling, memoria, RAG, evaluación y observabilidad. |
| [Fintech AI Assistant UI](https://github.com/rocaramon/fintech-ai-assistant-ui/blob/main/README.es.md) | Frontend React + TypeScript: componentes, estado, integración REST y pruebas. Laboratorio de 60 minutos. |

## Referencias

- [Documentación de React](https://es.react.dev/learn)
- [Manual de TypeScript](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Guía de Vite](https://vite.dev/guide/)
- [Guía de Vitest](https://vitest.dev/guide/)
