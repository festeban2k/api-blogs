# api-blog

API de blog para Doorman LATAM.

Microservicio hermano de `api-buildings` / `api-ticket-ts`, con la misma arquitectura hexagonal, desplegado como Lambdas de AWS detrás del API Gateway REST compartido (`https://api.{stage}.doormanlatam.com/blog`).

## Alcance

- **Lectura pública** (`GET /blog`, `GET /blog/{slug}`) — sin autenticación, consumida server-side por `landing-doorman` para renderizar el blog (SSR, SEO/GEO).
- **Administración** (`/blog/admin/*`) — requiere JWT válido (Lambda Authorizer compartido), pensada para ser consumida desde `admin-web-platform` como una sección más (igual que `buildings`/`tickets`/`visits`).
- **Búsqueda full-text** vía OpenSearch, sincronizada automáticamente desde DynamoDB mediante eventos de dominio (`BlogPostCreatedDomainEvent` / `BlogPostUpdatedDomainEvent` / `BlogPostDeletedDomainEvent` → EventBridge → Lambdas `on-blog-post-*`), mismo patrón que `buildings`.

## Requisitos

- Node.js 24+
- pnpm 11+
- Docker (para scans de seguridad)

## Configuración inicial

### 1. Clonar el repositorio

```bash
git clone https://github.com/doorman-soft/api-blog.git
cd api-blog
```

### 2. Configurar acceso a GitHub Packages

Este proyecto usa paquetes internos `@doorman-soft/lb-*` desde GitHub Packages:

1. Genera un Personal Access Token en GitHub con scope `read:packages`.
2. Crea el archivo `.npmrc` en la raíz (copia `.npmrc.example` y completa el token):

```
@doorman-soft:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=TU_TOKEN_AQUI
```

> ⚠️ No subas `.npmrc` a Git — ya está en `.gitignore`.

### 3. Instalar dependencias

```bash
pnpm install
```

### 4. Variables de entorno

Las variables por ambiente ya viven versionadas en `config/` (`.env.dev`, `.env.local`, `.env.prod`) — no contienen secretos reales, solo nombres de recursos AWS y rutas de SSM/Secrets Manager (las credenciales AWS se resuelven vía el perfil `doorman-dev`, no desde estos archivos). Ajusta `config/.env.local` si necesitas apuntar a recursos distintos en tu máquina.

## Scripts disponibles

| Comando                | Descripción                             |
| ----------------------- | ---------------------------------------- |
| `pnpm build`            | Compila el proyecto                      |
| `pnpm build:zip`        | Compila y empaqueta el Lambda (`bundle/index.zip`) |
| `pnpm lint`              | Ejecuta ESLint                          |
| `pnpm format`            | Formatea el código con Prettier         |
| `pnpm test`              | Ejecuta los tests                       |
| `pnpm full:check`        | Formato + lint + tests + seguridad      |
| `pnpm scan:all`          | Scans de seguridad (SCA + SAST)         |

## Desarrollo local

### Debugging con VS Code

1. Asegúrate de tener `.env.local` configurado.
2. Abre el panel de Run and Debug (`Ctrl+Shift+D`).
3. Selecciona "Debug Lambda Local".
4. Presiona `F5`.

El debugger ejecuta `src/local.ts`, que levanta un servidor HTTP real en `http://localhost:3000` traduciendo requests a eventos `APIGatewayProxyEvent` — mismo mecanismo que `api-buildings`.

## Despliegue

Automático vía GitHub Actions (workflows reutilizables de `doorman-soft/shared-workflows`):

| Branch    | Ambiente | Aprobación          |
| --------- | -------- | -------------------- |
| `develop` | dev      | Automático           |
| `main`    | prod     | Requiere aprobación  |

Requiere que estén desplegados previamente los stacks compartidos: `kms`, `agw`, `dynamodb` (con la tabla `doorman-{stage}-dynamo-blog` + GSIs `GSI-BlogPost-Slug` / `GSI-BlogPost-Status` ya agregados), `evb` (con el bus `blog`), `s3`, `opensearch`, `authorizer`, `vpc`.

Tras el primer deploy, correr una vez `POST /blog/indexes` (protegido, requiere JWT admin) para crear el índice de OpenSearch.

## Estructura del proyecto

```
config/            # .env.dev / .env.local / .env.prod — versionados, sin secretos reales
security/          # Configs de Fluid Attacks (SCA/SAST) para pnpm scan:*
.husky/            # Hooks de git: pre-commit (lint-staged), commit-msg (commitlint), pre-push (build+test)

src/
├── application/   # Casos de uso: commands, queries, events (sync a OpenSearch), setup
├── domain/        # Aggregate BlogPost, value objects, eventos de dominio, puertos, servicios de dominio
├── infrastructure/# Repositorios (Dynamo/OpenSearch), adapter S3, mappers, container (awilix)
└── presentation/  # Controllers (Lambda handlers) y validators (zod)

infra/
├── modules/lambda/     # Módulo Terraform genérico para Lambdas Node
└── stacks/main/        # Stack de este servicio: IAM, API Gateway, EventBridge, Lambdas
```

## Endpoints

```
GET    /blog                       público  — lista posts publicados (?q= para búsqueda full-text)
GET    /blog/{slug}                público  — post publicado por slug
GET    /blog/admin                 admin    — lista todos los posts (incl. drafts)
GET    /blog/admin/{id}            admin    — post por id
POST   /blog/admin                 admin    — crear post
PUT    /blog/admin/{id}            admin    — editar post
POST   /blog/admin/{id}/publish    admin    — publicar
POST   /blog/admin/{id}/unpublish  admin    — despublicar
DELETE /blog/admin/{id}            admin    — borrar (soft delete)
POST   /blog/indexes               admin    — crear/verificar el índice de OpenSearch (una vez)
```
