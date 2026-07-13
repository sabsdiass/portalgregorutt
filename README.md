<a id="english"></a>

# Portal Gregorutt

**A role-based B2B customer portal built to centralize orders, product documentation, communications, and client operations.**

[English](#english) · [Español](#espanol)

![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=111827)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Local-003B57?logo=sqlite&logoColor=white)

> Final degree project developed for the **Web Application Development (DAW)** program.  
> The public repository uses sanitized demonstration data and excludes private runtime files, secrets, and local databases.

---

## Overview

Portal Gregorutt is a private B2B platform designed around a real business workflow. It gives customers a single place to browse the product catalog, place and track orders, access technical documents, and receive account notifications.

Internal teams use the same application to manage customers, orders, products, communications, technical files, and currency settings through role-based interfaces.

The project was designed and implemented end to end as a full-stack monorepo, covering frontend architecture, REST API design, authentication, authorization, data modeling, file access, and local development tooling.

## What makes this project stand out

- **Three role-based experiences:** `CLIENTE`, `COMERCIAL`, and `ADMIN`.
- **End-to-end order workflow:** the cart is persisted as a `DRAFT` order and becomes `RECEIVED` at checkout.
- **Private document delivery:** FDS and technical bulletins are downloaded through the authenticated backend instead of being exposed as public static files.
- **Business-focused catalog:** multilingual product content, GTIN-based records, images, and configurable BRL/EUR display.
- **Operational dashboards:** customers and internal teams see different actions, summaries, and navigation.
- **Reproducible demo environment:** Prisma seed data creates users, clients, products, orders, communications, documents, and notifications.
- **Portfolio-safe public version:** commercial values and identifiers are sanitized; secrets, databases, and private runtime documents are excluded.

## Core features

### Customer portal

- Account registration and JWT-based authentication
- Dashboard with order and notification summaries
- Product catalog with search and localized content
- Persistent shopping cart
- Checkout and order history
- Detailed order views
- FDS and technical bulletin access
- In-app notifications
- Profile, address, and password management

### Commercial workspace

- Customer and account management
- Order review and status operations
- Product catalog administration
- Technical document management
- Communication publishing
- Notification workflows

### Administration

- Commercial-user activation and access control
- Global configuration
- Currency settings
- Full operational visibility

## Architecture

```mermaid
flowchart LR
    U["Customer / Commercial / Admin"] --> W["React + Vite SPA"]
    W -->|"REST API + JWT"| A["NestJS API"]
    A --> R["Role and ownership guards"]
    R --> P["Prisma ORM"]
    P --> D[("SQLite")]
    A --> S["Private file storage"]
```

### Monorepo structure

```text
portalgregorutt/
├── apps/
│   ├── api/                 # NestJS REST API
│   └── web/                 # React + Vite SPA
├── prisma/
│   ├── schema.prisma        # Data model
│   └── seed.js              # Reproducible sanitized demo data
├── storage/
│   ├── demo/                # Anonymized demonstration PDFs
│   └── product-documents/   # Runtime-only private documents
├── .env.example
├── package.json
└── README.md
```

## Key design decisions

### The cart is an order

Instead of maintaining separate cart and order models, the application stores an active cart as an order with status `DRAFT`. Checkout transitions it to `RECEIVED`.

This keeps item calculations and ownership rules in one domain model and avoids duplicating persistence logic.

### Authorization is enforced in the backend

The frontend adapts the interface to each role, but access control does not depend on the UI. Protected API routes validate JWT authentication, role permissions, and customer ownership.

### Documents remain private

Product documents are stored outside the public frontend and are served only through authenticated API endpoints. This allows the backend to verify whether a user is allowed to access a file.

### The public seed is safe and reproducible

The repository includes demonstration users and business flows, while real commercial values, identifiers, local databases, environment secrets, and runtime documents remain outside version control.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 8, TypeScript, React Router, i18next, Lucide React |
| Backend | NestJS 11, TypeScript, REST API |
| Data | Prisma ORM 6, SQLite |
| Authentication | JWT, role-based access control |
| Tooling | npm workspaces, TypeScript compiler, Prisma CLI |
| Storage | Backend-controlled local file storage for the MVP |

## Data model

The main domain entities include:

- `Client`
- `User`
- `Product`
- `Order`
- `OrderItem`
- `ProductDocument`
- `FileAsset`
- `News`
- `Notification`
- `CurrencySettings`
- `Address`
- `PasswordResetToken`

## Getting started

### Requirements

- Node.js 20 LTS or newer
- npm
- A modern browser

Docker is not required for the current local environment because the MVP uses SQLite.

### 1. Clone and install

```bash
git clone https://github.com/sabsdiass/portalgregorutt.git
cd portalgregorutt
npm install
```

### 2. Create the local environment file

macOS and Linux:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Default local configuration:

| Variable | Example | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | Local SQLite database |
| `JWT_SECRET` | `replace-with-a-long-random-secret` | JWT signing secret |
| `JWT_EXPIRES_IN_SECONDS` | `28800` | Session duration |
| `API_PORT` | `3000` | NestJS API port |
| `WEB_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

### 3. Prepare the database

```bash
npm run prisma:generate
npm run db:push
npm run db:seed
```

The seed creates demonstration users, customers, products, orders, documents, communications, currency settings, and notifications.

### 4. Run the application

Terminal 1 — API:

```bash
npm run dev:api
```

Terminal 2 — Web:

```bash
npm run dev:web
```

Open:

```text
http://localhost:5173
```

The API is available at:

```text
http://localhost:3000/api
```

## Demo accounts

All demonstration accounts use the password:

```text
demo1234
```

| Email | Role | Experience |
| --- | --- | --- |
| `admin@gregorutt.com` | `ADMIN` | Global administration |
| `comercial@gregorutt.com` | `COMERCIAL` | Internal commercial operations |
| `cliente@gregorutt.com` | `CLIENTE` | Main customer portal |
| `horizonte@empresa.com` | `CLIENTE` | Demo company with multiple orders |
| `lucas.fernandez@personal.com` | `CLIENTE` | Demo individual customer |

## Validation

The public version has been validated with:

```bash
npm run prisma:validate
npm run typecheck
npm run build
```

These commands validate the Prisma schema, run TypeScript checks across both workspaces, and generate production builds for the API and web application.

## Security and repository hygiene

- Real `.env` files are ignored.
- Local SQLite databases are ignored.
- `node_modules`, build outputs, IDE metadata, and TypeScript caches are ignored.
- Private runtime product documents are ignored.
- Demo PDFs are anonymized.
- Public seed values are sanitized.
- File access is routed through authenticated backend endpoints.

## Current MVP boundaries

- SQLite is intended for local development and demonstration.
- Real email delivery is not enabled; password-reset tokens are exposed through the local API workflow.
- ERP integration, digital signatures, advanced analytics, and a native mobile application are outside the current scope.
- A production deployment would require hardened secrets, persistent managed storage, production database infrastructure, monitoring, and deployment automation.

## Future improvements

- PostgreSQL migration
- Automated unit and integration tests
- Email provider integration
- Cloud object storage
- Audit logs
- CI/CD with GitHub Actions
- Production deployment
- Advanced reporting and analytics

## Author

**Sabrina Dias**  
Full-stack web developer and digital designer

[GitHub profile](https://github.com/sabsdiass)

---

<a id="espanol"></a>

# Portal Gregorutt — Español

**Portal B2B con control de acceso por roles, creado para centralizar pedidos, documentación técnica, comunicaciones y operaciones de clientes.**

[English](#english) · [Español](#espanol)

> Proyecto final desarrollado para el ciclo de **Desarrollo de Aplicaciones Web (DAW)**.  
> El repositorio público utiliza datos de demostración sanitizados y excluye archivos privados, secretos y bases de datos locales.

---

## Descripción general

Portal Gregorutt es una plataforma B2B privada diseñada a partir de un flujo empresarial real. Permite que los clientes consulten el catálogo, realicen y acompañen pedidos, descarguen documentación técnica y reciban notificaciones desde un único entorno.

Los perfiles internos utilizan la misma aplicación para gestionar clientes, pedidos, productos, comunicados, archivos técnicos y configuración de moneda mediante interfaces adaptadas a cada rol.

El proyecto fue diseñado e implementado de extremo a extremo como un monorepo full stack, incluyendo arquitectura frontend, API REST, autenticación, autorización, modelado de datos, acceso privado a archivos y herramientas de desarrollo local.

## Puntos destacados

- **Tres experiencias por rol:** `CLIENTE`, `COMERCIAL` y `ADMIN`.
- **Flujo completo de pedidos:** el carrito se guarda como pedido `DRAFT` y pasa a `RECEIVED` al finalizar la compra.
- **Documentación privada:** las FDS y los boletines técnicos se descargan mediante el backend autenticado.
- **Catálogo orientado al negocio:** contenido multilingüe, registros por GTIN, imágenes y visualización configurable en BRL/EUR.
- **Paneles operativos:** clientes y equipos internos reciben acciones, resúmenes y navegación diferentes.
- **Entorno demo reproducible:** el seed de Prisma crea usuarios, clientes, productos, pedidos, comunicados, documentos y notificaciones.
- **Versión pública segura:** los valores comerciales e identificadores están sanitizados y los archivos privados permanecen fuera del repositorio.

## Funcionalidades

### Portal del cliente

- Registro de cuenta y autenticación mediante JWT
- Dashboard con resúmenes de pedidos y notificaciones
- Catálogo de productos con búsqueda y contenido localizado
- Carrito persistente
- Checkout e historial de pedidos
- Detalle de pedidos
- Acceso a FDS y boletines técnicos
- Notificaciones dentro de la aplicación
- Gestión de perfil, dirección y contraseña

### Área comercial

- Gestión de clientes y cuentas
- Revisión de pedidos y operaciones de estado
- Administración del catálogo
- Gestión de documentos técnicos
- Publicación de comunicados
- Flujos de notificaciones

### Administración

- Activación y control de acceso de usuarios comerciales
- Configuración global
- Ajustes de moneda
- Visibilidad operativa completa

## Arquitectura

```mermaid
flowchart LR
    U["Cliente / Comercial / Admin"] --> W["SPA React + Vite"]
    W -->|"API REST + JWT"| A["API NestJS"]
    A --> R["Guards de rol y propiedad"]
    R --> P["Prisma ORM"]
    P --> D[("SQLite")]
    A --> S["Almacenamiento privado"]
```

## Decisiones de diseño

### El carrito es un pedido

La aplicación almacena el carrito activo como un pedido con estado `DRAFT`. Al finalizar la compra, el estado pasa a `RECEIVED`.

De esta manera, los cálculos de ítems y las reglas de propiedad permanecen dentro de un único modelo de dominio.

### La autorización se valida en el backend

El frontend adapta la experiencia según el rol, pero la seguridad no depende de la interfaz. Las rutas protegidas validan autenticación JWT, permisos y pertenencia del cliente.

### Los documentos permanecen privados

Los documentos de producto no se exponen como archivos estáticos públicos. El backend los entrega únicamente después de comprobar la autorización del usuario.

### El seed público es seguro y reproducible

El repositorio incluye usuarios y flujos demostrativos, mientras que los valores comerciales reales, identificadores, bases de datos locales, secretos y documentos privados permanecen fuera del control de versiones.

## Stack tecnológico

| Capa | Tecnologías |
| --- | --- |
| Frontend | React 18, Vite 8, TypeScript, React Router, i18next, Lucide React |
| Backend | NestJS 11, TypeScript, API REST |
| Datos | Prisma ORM 6, SQLite |
| Autenticación | JWT y control de acceso por roles |
| Herramientas | npm workspaces, TypeScript compiler, Prisma CLI |
| Archivos | Almacenamiento local controlado por el backend para el MVP |

## Instalación

### Requisitos

- Node.js 20 LTS o superior
- npm
- Navegador moderno

Docker no es necesario para el entorno local actual porque el MVP utiliza SQLite.

### 1. Clonar e instalar

```bash
git clone https://github.com/sabsdiass/portalgregorutt.git
cd portalgregorutt
npm install
```

### 2. Crear el archivo de entorno

macOS y Linux:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 3. Preparar la base de datos

```bash
npm run prisma:generate
npm run db:push
npm run db:seed
```

### 4. Ejecutar la aplicación

Terminal 1 — API:

```bash
npm run dev:api
```

Terminal 2 — Web:

```bash
npm run dev:web
```

Abrir:

```text
http://localhost:5173
```

## Usuarios de demostración

Contraseña para todos los usuarios:

```text
demo1234
```

| Email | Rol | Experiencia |
| --- | --- | --- |
| `admin@gregorutt.com` | `ADMIN` | Administración global |
| `comercial@gregorutt.com` | `COMERCIAL` | Operaciones comerciales internas |
| `cliente@gregorutt.com` | `CLIENTE` | Portal principal del cliente |
| `horizonte@empresa.com` | `CLIENTE` | Empresa demo con varios pedidos |
| `lucas.fernandez@personal.com` | `CLIENTE` | Cliente persona física demo |

## Validación

```bash
npm run prisma:validate
npm run typecheck
npm run build
```

Estos comandos validan el schema de Prisma, ejecutan el control de tipos en ambos workspaces y generan los builds de producción.

## Seguridad del repositorio

- Los archivos `.env` reales están ignorados.
- Las bases de datos SQLite locales están ignoradas.
- `node_modules`, builds, metadatos del IDE y cachés de TypeScript están ignorados.
- Los documentos privados generados en tiempo de ejecución están ignorados.
- Los PDFs de demostración están anonimizados.
- Los datos del seed público están sanitizados.
- El acceso a archivos se realiza mediante endpoints autenticados.

## Límites actuales del MVP

- SQLite está orientado al desarrollo local y a la demostración.
- El envío real de emails no está habilitado.
- La integración con ERP, firma digital, analítica avanzada y aplicación móvil nativa quedan fuera del alcance actual.
- Una implementación en producción requeriría secretos protegidos, almacenamiento persistente, infraestructura de base de datos, monitorización y automatización de despliegue.

## Próximas mejoras

- Migración a PostgreSQL
- Tests unitarios y de integración
- Integración con un proveedor de email
- Almacenamiento de objetos en la nube
- Logs de auditoría
- CI/CD con GitHub Actions
- Despliegue de producción
- Informes y analítica avanzada

## Autora

**Sabrina Dias**  
Desarrolladora web full stack y diseñadora digital

[Perfil de GitHub](https://github.com/sabsdiass)
