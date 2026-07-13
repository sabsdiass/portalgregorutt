# Portal Gregorutt

Portal SaaS B2B privado para Gregorutt. La aplicacion permite a clientes consultar pedidos, comprar desde catalogo, descargar documentos tecnicos y recibir notificaciones; y permite a perfiles internos operar pedidos, catalogo, documentos, comunicados, usuarios y configuracion de moneda.

## Estado del proyecto

- Proyecto: `Portal Gregorutt`
- Nombre tecnico: `portalgregorutt`
- Stack: React + Vite + TypeScript, NestJS, Prisma y SQLite
- Monorepo: npm workspaces (`@p001/web`, `@p001/api`)
- API local: `http://localhost:3000/api`
- Web local: `http://localhost:5173`
- Base de datos local: SQLite mediante Prisma (`prisma/schema.prisma`)
- Datos de prueba: `prisma/seed.js`
- Almacenamiento privado: `storage/`

## Funcionalidades principales

- Login, registro de cliente y recuperacion de password mediante token operativo en entorno local.
- Roles `CLIENTE`, `COMERCIAL` y `ADMIN`.
- Portal cliente con dashboard, pedidos, detalle de pedido, catalogo, carrito, FDS, boletines tecnicos, notificaciones y perfil.
- Panel interno para pedidos, comunicados, usuarios, catalogo, documentos tecnicos, moneda, notificaciones y perfil.
- Catalogo Gregorutt con productos GTIN, imagenes, descripciones en portugues/espanol y precios en BRL/EUR segun configuracion.
- Carrito implementado como pedido `DRAFT`; checkout convierte el carrito en pedido `RECEIVED`.
- Documentos PDF privados descargados siempre a traves del backend con JWT y validacion de permisos.
- Notificaciones in-app para eventos de cuenta y pedidos.

## Requisitos

Instalar antes de ejecutar el proyecto:

| Requisito | Version recomendada | Uso |
| --- | --- | --- |
| Node.js | 20 LTS o superior | Ejecutar API, web, Prisma y scripts npm |
| npm | Incluido con Node.js | Instalar dependencias y lanzar workspaces |
| Navegador moderno | Chrome, Edge, Firefox o Safari | Usar la web local |

No hace falta Docker para ejecutar el entorno local actual: la persistencia usa SQLite.

## Instalacion por sistema operativo

### macOS

1. Instala Node.js LTS desde `https://nodejs.org/`.
2. Abre Terminal.
3. Entra a la carpeta del proyecto:

```bash
cd <ruta-del-proyecto>
```

4. Instala dependencias:

```bash
npm install
```

### Windows

1. Instala Node.js LTS desde `https://nodejs.org/`.
2. Abre PowerShell.
3. Entra a la carpeta del proyecto. Ajusta la ruta si tu repositorio esta en otra ubicacion:

```powershell
cd <ruta-del-proyecto>
```

4. Instala dependencias:

```powershell
npm install
```

### Linux

1. Instala Node.js LTS usando el instalador oficial de `https://nodejs.org/` o el gestor de paquetes de tu distribucion.
2. Abre una terminal.
3. Entra a la carpeta del proyecto:

```bash
cd <ruta-del-proyecto>
```

4. Instala dependencias:

```bash
npm install
```

## Configuracion local

El proyecto usa variables de entorno para API, Prisma y JWT. No guardes secretos reales en el repositorio.

### macOS y Linux

```bash
cp .env.example .env
```

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

Valores relevantes para desarrollo local:

| Variable | Valor local habitual | Nota |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | SQLite dentro de `prisma/` |
| `JWT_SECRET` | valor local de desarrollo | Cambiar en entornos compartidos |
| `JWT_EXPIRES_IN_SECONDS` | `28800` | Duracion de sesion |
| `API_PORT` | `3000` | Puerto de NestJS |
| `WEB_ORIGIN` | `http://localhost:5173` | Origen permitido por CORS |

El email real no es parte operativa del MVP actual. La recuperacion de password genera un token y lo muestra en la consola de la API.

## Preparar base de datos

Ejecutar desde la raiz del proyecto:

```bash
npm run prisma:generate
npm run db:push
npm run db:seed
```

Estos comandos generan el cliente Prisma, sincronizan el schema con SQLite y cargan datos iniciales de prueba: usuarios, clientes, pedidos, productos, documentos, comunicados, moneda y notificaciones.

## Ejecutar en desarrollo

Usa dos terminales para que funcione igual en macOS, Windows y Linux.

Terminal 1 - API:

```bash
npm run dev:api
```

Terminal 2 - Web:

```bash
npm run dev:web
```

Luego abre:

```text
http://localhost:5173
```

Notas de desarrollo:

- La API queda en `http://localhost:3000/api`.
- Vite sirve la web en `http://localhost:5173` y redirige `/api` hacia `localhost:3000`.
- El script de API compila TypeScript y ejecuta `dist/main.js`; si cambias codigo backend, reinicia la terminal de API.
- El frontend recarga automaticamente con Vite.

## Validacion local

Comandos utiles desde la carpeta del proyecto:

```bash
npm run prisma:validate
npm run typecheck
npm run build --workspace @p001/api
npm run build --workspace @p001/web
```

Smoke manual minimo:

1. Entrar en `http://localhost:5173/login`.
2. Iniciar sesion como `cliente@gregorutt.com`.
3. Abrir catalogo, agregar un producto al carrito y finalizar pedido.
4. Entrar como `admin@gregorutt.com` o `comercial@gregorutt.com`.
5. Revisar pedidos, documentos, catalogo, moneda y notificaciones.

## Usuarios de prueba

Password de prueba para todos: `demo1234`.

| Email | Rol | Uso |
| --- | --- | --- |
| `admin@gregorutt.com` | `ADMIN` | Administracion global |
| `comercial@gregorutt.com` | `COMERCIAL` | Operacion interna |
| `cliente@gregorutt.com` | `CLIENTE` | Portal cliente principal |
| `horizonte@empresa.com` | `CLIENTE` | Empresa de prueba con varios pedidos |
| `lucas.fernandez@personal.com` | `CLIENTE` | Cliente persona fisica de prueba |

## Estructura

```text
portalgregorutt/
  apps/
    api/                 NestJS REST API
    web/                 React + Vite SPA
  prisma/
    schema.prisma        Modelo de datos
    seed.js              Datos iniciales reproducibles
    dev.db               SQLite local generado
  storage/
    demo/                PDFs de prueba
    product-documents/   FDS y boletines por producto
  README.md
  architecture-overview.md
  application-architecture-detail.md
  user-guide.md
```

## Limites actuales

- SQLite esta pensado para desarrollo local; produccion requeriria endurecer configuracion y probablemente migrar persistencia.
- No hay integracion ERP, firma digital, app movil nativa ni analitica avanzada.
- El envio real de email no esta activo en el flujo actual.
