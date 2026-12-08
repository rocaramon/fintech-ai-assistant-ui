# Fintech AI Assistant UI

[English](README.md) · [Guía práctica de una hora](docs/tutorial/follow-along.es.md)

Laboratorio de React y TypeScript para desarrolladores Java. Sigue una pregunta sobre un movimiento bancario ficticio desde el formulario hasta Spring Boot y observa cómo React presenta la respuesta, las transacciones citadas y la indicación de revisión humana.

## Ejecutar en local

Usa Node.js 24 LTS y npm 11. Arranca el backend y su modelo siguiendo la [guía de Fintech AI Assistant](https://github.com/rocaramon/fintech-ai-assistant). Con Spring Boot en el puerto 8080, ejecuta estos comandos desde este directorio.

```sh
npm ci
npm run dev
```

Abre la dirección que imprima Vite, normalmente http://localhost:5173. Elige DEMO-001 y V3.2, selecciona una consulta sugerida, edítala y pulsa Enter. Shift+Enter inserta un salto de línea. Pregunta por TX002 y luego por el comercio de esa compra.

## Arquitectura

```mermaid
flowchart LR
  A[Formulario React] -->|Petición tipada| B[Fetch API]
  B -->|POST /api/version/assistant| C[Proxy local de Vite]
  C -->|Puerto 8080| D[Spring Boot y Spring AI]
  D -->|Answer en JSON mediante el proxy| B
  B -->|Actualización de estado| E[Historial en React]
```

El navegador envía accountId, conversationId y question. Spring devuelve answer, transactionIds y requiresHumanReview. El controlador admite v1, v2, v3, v3.1, v3.2 y v5. V1 invoca herramientas. V2 incorpora memoria. Las tres variantes V3 recuperan políticas con estrategias distintas. V5 añade observabilidad. El backend consulta los movimientos, recupera las políticas y ejecuta el modelo.

## Mapa del código

| Archivo | Qué estudiar |
|---|---|
| src/types/assistant.ts | Contratos REST, versiones y unión de mensajes |
| src/main.tsx, src/App.tsx | Punto de entrada, estado de sesión, formulario e historial |
| src/components/Welcome.tsx, Icon.tsx | Preguntas sugeridas e iconos |
| src/services/assistant.ts | HTTP, cancelación y validación del JSON |
| src/styles.css | Diseño oscuro adaptable |
| src/App.test.tsx | Pruebas de interacción con Vitest, React Testing Library y jsdom |
| vite.config.ts | Integración React, proxy y entorno de pruebas |

## Validación y compilación

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

Las pruebas sustituyen fetch. La aplicación en ejecución consulta la API. En producción, el servidor que publique dist/ debe redirigir /api hacia Spring Boot. Vite se encarga de ello durante el desarrollo.

## Alcance

Las consultas son de lectura sobre dos cuentas ficticias en MXN. El historial vive en memoria y se reinicia al recargar, cambiar de cuenta o versión, o abrir otra conversación. V1 recibe el identificador de conversación pero su controlador prescinde de la memoria. La cancelación interrumpe la espera en el navegador y el modelo puede continuar procesando en el servidor. La autenticación, el almacenamiento persistente y el despliegue productivo quedan fuera del laboratorio.
