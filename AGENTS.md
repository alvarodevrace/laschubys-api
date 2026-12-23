# AGENTS.md — Las Chubys Backend

> Instrucciones de proyecto para agentes de código que operan en `LasChubys-Back`.
> Lee siempre `../../vault/laschubys/00-Index/INDEX.md` y `../../vault/INFRA-GLOBAL.md` antes de este archivo.

## Proyecto

| Campo            | Valor                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Nombre           | Las Chubys — Backend                                                                                                           |
| Repo             | https://github.com/alvarodevrace/laschubys-api                                                                                 |
| Stack            | NestJS 11, Supabase (Postgres 15), Supabase Auth, class-validator, class-transformer, cache-manager, throttler, helmet, Sentry |
| Package manager  | Bun                                                                                                                            |
| Rama default     | `main`                                                                                                                         |
| Rama integración | `develop`                                                                                                                      |

## Agentes que operan aquí

| Agente | Rol en este proyecto                                                         |
| ------ | ---------------------------------------------------------------------------- |
| KIMICO | Orquestador. Abre PRs y coordina QA; nunca aprueba ni mergea.                |
| worker | Dueño del código NestJS. Implementa módulos, servicios, DTOs, guards.        |
| n8n    | Integra workflows de n8n cuando el backend expone webhooks o consume APIs.   |
| qa     | QA: tests unitarios/e2e, typecheck, build. Nunca modifica código productivo. |

## Stack y convenciones técnicas

- NestJS 11 con el adapter Express (`@nestjs/platform-express`).
- Módulos por dominio bajo `src/modules/`.
- DTOs con `class-validator` + `class-transformer`.
- Auth vía Supabase Auth / tokens de sesión; guards validan sesión contra Supabase.
- Interceptores para logging/errores.
- Servicio de Supabase con service role key solo en backend; nunca exponer al frontend.
- Estructura actual:
  ```
  src/
    modules/     # admin, auth, checkout, comments, contact, content, health, supabase
    shared/      # config, csrf, http, types
  ```
- No lógica de negocio en controllers; controllers delegan a services.
- Manejo de errores centralizado; no devolver stack traces en producción.

## Scripts obligatorios antes de entregar

```bash
bun run typecheck
bun run test
bun run build
```

## Flujo Git (LEY DE RAMAS)

```
rama feature (feature/LCH-N-nombre) → commits locales → build/test OK
→ push feature/LCH-N-nombre
→ PR feature → develop
→ QA pass (`qa`) + CI verde
→ Álvaro aprueba → merge a develop
→ PR develop → main
→ Álvaro aprueba → merge → deploy Dokploy
```

- Nunca push directo a `main` ni `develop`.
- Nunca merge a `develop` sin QA del agente `qa`.
- Nombres de rama: `feature/LCH-N-nombre-corto`.
- KIMICO nunca aprueba su propio PR; solo Álvaro aprueba.

## Reglas de frontera

- `worker` no modifica schema de Supabase sin seguir el Protocolo RX (diseño, pre-mortem de 3 escenarios de fallo y contrato de verificación, antes de ejecutar).
- `n8n` no toca lógica de negocio; solo integraciones n8n/webhooks.
- `qa` solo reporta; los bugs los corrige `worker`.
- Cambios RLS/RPC críticos requieren pre-mortem y aprobación de Álvaro.

## Ritual de cierre

1. Crear dump en `../../vault/laschubys/temp/YYYY-MM-DD-<AGENTE>.md`.
2. Migrar memorias relevantes de Engram a `../../vault/laschubys/10-Log/LOG.md` o `../../vault/laschubys/20-Tech/decisions/`.

## Memoria del proyecto

- Decisiones técnicas: `../../vault/laschubys/20-Tech/decisions/`.
- Especificaciones de producto: `../../vault/laschubys/30-Product/specs/`.
- Log diario: `../../vault/laschubys/10-Log/LOG.md`.

## Estándares (revisión pre-commit GGA)

REJECT if:

- Secrets, credenciales o tokens hardcodeados (solo refs `bitwarden:global/*` o variables de entorno)
- Lógica de negocio en controllers (controllers delegan a services)
- Stack traces o errores internos devueltos al cliente en producción
- Módulo nuevo fuera de `src/modules/` (módulos por dominio)
- Service role key de Supabase expuesta fuera del backend
- Cambios de schema/RLS/RPC sin Protocol RX documentado
- `any` sin justificación

REQUIRE:

- DTOs con `class-validator` + `class-transformer`
- Guards que validan sesión contra Supabase en rutas protegidas
- Manejo de errores centralizado
- Pasar `bun run typecheck`, `bun run test` y `bun run build` antes de entregar
- Commits en español, conventional commits

PREFER:

- Seguir el adapter HTTP configurado (no introducir un segundo adapter)
- Interceptores para logging y errores transversales
