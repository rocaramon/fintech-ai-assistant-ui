# De una pregunta a una respuesta en 60 minutos

[English](follow-along.md) · [Preparar el entorno](../../README.es.md)

Arranca Vite, abre la pestaña Red del navegador y selecciona DEMO-001. Sigue una compra de HEB por toda la aplicación. Haz un cambio por vez y revierte cada ejercicio antes de continuar.

### 1. TypeScript y contratos de datos · 8 min

Abre src/types/assistant.ts y compara AssistantRequest y Answer con los records Java del backend. Una interfaz describe la forma del objeto. Examina Version y el discriminante role en Message. En src/App.tsx cambia temporalmente el valor inicial de useState<Version> a 'v4'. Ejecuta npm run typecheck. El compilador señala el literal incompatible antes de que se envíe una petición.

### 2. Componentes y JSX · 7 min

En src/main.tsx sigue createRoot hasta App y luego Welcome en src/components/Welcome.tsx. Una función devuelve JSX a partir de sus entradas. Localiza suggestions.map y la key que identifica cada tarjeta cuando React compara dos renders. Cambia el título de la tarjeta HEB. Vite muestra el texto nuevo y la pregunta de la tarjeta sigue siendo la misma.

### 3. Props y manejo de estado · 9 min

En src/App.tsx sigue onChoose desde Welcome hasta setDraft. El padre pasa una función como prop y vuelve a renderizar Chat al actualizar el estado. Lee setMessages(previous => [...previous, ...]) como la construcción de una lista nueva a partir de la anterior. Cambia la cuenta inicial a DEMO-002. Al recargar, tanto el selector como la tarjeta reflejan ese valor. Abre otro chat y observa que el cambio de key reinicia el estado local.

### 4. Eventos y formularios · 8 min

En Chat relaciona el value del textarea con onChange y el onSubmit del formulario. Selecciona la sugerencia HEB y añade «este mes». El dato enviado será el borrador editado. Cambia maxLength a 30 y pega un texto más largo. El navegador limita el campo. Sigue Enter hasta requestSubmit y preventDefault para ver por qué el envío conserva la página.

### 5. Consumo de APIs REST · 10 min

En src/services/assistant.ts localiza JSON.stringify, await fetch y response.json(). Compara la ruta con el proxy de vite.config.ts. Con V3.2 envía la pregunta y observa el POST y los tres campos de respuesta en Red. Cambia el texto de la sugerencia HEB en Welcome, envíala y compara el nuevo campo question. Un segundo envío en el mismo chat conserva conversationId. Cambiar la versión genera otro identificador. El guard sobre active bloquea un envío duplicado mientras esperas.

### 6. Renderizado condicional y manejo de errores · 10 min

En src/App.tsx sigue loading, error y requiresHumanReview hasta sus ramas JSX. En el navegador activa el modo sin conexión después de cargar la página y envía una pregunta. Aparecen el error y el borrador recuperado. Cambia el prefijo del mensaje en el catch, vuelve a provocar el fallo y comprueba el texto. Recupera la conexión y reintenta. Lee la limpieza de useEffect junto con signal.aborted para entender por qué una respuesta tardía pertenece al chat anterior.

### 7. Pruebas automatizadas básicas · 8 min

En src/App.test.tsx sigue render → fireEvent → findByText. Una prueba reemplaza fetch y guarda sus argumentos para comprobar el JSON sin invocar un modelo. Ejecuta npm test. Cambia TX002 por TX099 únicamente en la respuesta de prueba y vuelve a ejecutar. La expectativa sobre la transacción falla aunque el texto de la respuesta siga pasando. Restablece el valor, ejecuta las pruebas y termina con npm run build.
