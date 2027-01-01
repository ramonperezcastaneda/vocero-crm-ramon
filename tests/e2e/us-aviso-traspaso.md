# E2E — 086: el cliente sabe que lo atenderá una persona

Automatizado en `scripts/e2e-aviso-traspaso.mjs` (`pnpm test:e2e:aviso-traspaso`).

## Preparación

La configuración estándar de la 036 (ver `scripts/lib/cerebro-falso.mjs`) y
`DATABASE_URL` en el entorno del guion: las horas se mueven en la base.

## Casos

1. **El agente traspasa y el cliente sigue preguntando.** Al traspasar no sale
   nada (la última palabra es del agente). El cliente pregunta: recibe un aviso,
   la IA sigue en pausa y la conversación sigue en «Esperando». Si insiste, no
   se repite. Cuando la IA vuelve, recibe también la pregunta anterior al aviso.
   En un traspaso nuevo se avisa otra vez.
2. **El agente se despide.** Ni el traspaso ni un «gracias» mandan el aviso.
3. **El agente falla sin contestar** (`error`). El aviso sale al traspasar.
4. **Contestó una persona** (`manual_reply`). No hay aviso.
