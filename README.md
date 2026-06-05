# DNA Music — Sistema de Gestión de Estudiantes

Sistema fullstack para la gestión de estudiantes en una escuela de música con sedes múltiples.

---

## Tabla de contenido

1. [Stack tecnológico](#stack-tecnológico)
2. [Requisitos previos](#requisitos-previos)
3. [Instalación y configuración](#instalación-y-configuración)
4. [Variables de entorno](#variables-de-entorno)
5. [Cómo ejecutar el proyecto](#cómo-ejecutar-el-proyecto)
6. [Credenciales de prueba](#credenciales-de-prueba)
7. [Documentación de la API](#documentación-de-la-api)
8. [Arquitectura del proyecto](#arquitectura-del-proyecto)

---

## Stack tecnológico

| Capa           | Tecnología                    | Versión |
| -------------- | ------------------------------ | -------- |
| Runtime        | Node.js                        | 20+      |
| Framework API  | Express                        | 5.x      |
| ORM            | Prisma                         | 5.x      |
| Base de datos  | PostgreSQL                     | 16+      |
| Lenguaje       | TypeScript                     | 5.x      |
| Validación    | Zod                            | 4.x      |
| Autenticación | JSON Web Tokens (jsonwebtoken) | 9.x      |
| Hashing        | bcryptjs                       | 3.x      |
| Seguridad HTTP | Helmet + express-rate-limit    | —       |
| Frontend       | React + Vite                   | 18 / 6   |
| Estilos        | Tailwind CSS                   | 4.x      |
| Cliente HTTP   | Axios                          | —       |
| Iconos         | Lucide React                   | —       |

---

## Requisitos previos

- **Node.js** 20 o superior
- **PostgreSQL** 16 o superior en ejecución local
- **npm** 10 o superior

Verificar instalaciones:

```bash
node -v      # v20.x.x
npm -v       # 10.x.x
psql --version
```

---

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd NodeJS_DNA-Music
```

### 2. Instalar dependencias del backend

```bash
cd api
npm install
```

### 3. Instalar dependencias del frontend

```bash
cd ../web
npm install
```

### 4. Crear la base de datos

```sql
-- Conectarse a PostgreSQL y ejecutar:
CREATE DATABASE dna_music;
```

### 5. Configurar variables de entorno

Copiar el archivo de ejemplo y completar los valores:

```bash
cd api
cp .env.example .env
```

Ver sección [Variables de entorno](#variables-de-entorno) para los detalles.

### 6. Ejecutar migraciones y cargar datos iniciales

```bash
cd api
npm run db:migrate   # Crea las tablas en la BD
npm run db:seed      # Carga sedes, usuarios y estudiantes de prueba
```

---

## Variables de entorno

Archivo `api/.env`:

```env
# Base de datos
DATABASE_URL="postgresql://postgres:tu_password@localhost:5432/dna_music"

# JWT
JWT_SECRET="cambia-esto-por-un-secreto-seguro-de-al-menos-32-caracteres"
JWT_EXPIRES_IN="1h"

# Servidor
PORT=3000
NODE_ENV=development

# Rate limiting (opcional — valores por defecto si se omiten)
RATE_LIMIT_WINDOW_MS=900000   # 15 minutos
RATE_LIMIT_MAX_REQUESTS=10    # 10 intentos por ventana
```

> **Seguridad:** el servidor falla en arranque si `DATABASE_URL` o `JWT_SECRET` no están definidas (patrón Fail Fast en `env.ts`).

---

## Cómo ejecutar el proyecto

### Desarrollo (con hot-reload)

**Terminal 1 — API:**

```bash
cd api
npm run dev
# Servidor disponible en http://localhost:3000
```

**Terminal 2 — Frontend:**

```bash
cd web
npm run dev
# Aplicación disponible en http://localhost:5173
```

### Producción

**Backend:**

```bash
cd api
npm run build          # Compila TypeScript → dist/
npm run db:migrate:prod  # Aplica migraciones sin resetear datos
npm start              # Ejecuta dist/index.js
```

**Frontend:**

```bash
cd web
npm run build          # Genera dist/ con los assets estáticos
npm run preview        # Previsualizar el build localmente
```

### Comandos útiles de base de datos

```bash
cd api
npm run db:generate    # Regenerar cliente Prisma tras cambios en schema
npm run db:seed        # Repoblar la BD con datos de prueba
npm run db:reset       # Borrar y recrear toda la BD (⚠️ destructivo)
```

---

## Credenciales de prueba

Estas credenciales son cargadas por el seed (`npm run db:seed`):

| Rol      | Email                        | Contraseña   | Acceso                                                 |
| -------- | ---------------------------- | ------------- | ------------------------------------------------------ |
| ADMIN    | `admin@dnamusic.co`        | `Admin123!` | Todo el sistema — stats, sedes, todos los estudiantes |
| OPERADOR | `operador.bog@dnamusic.co` | `Oper123!`  | Solo estudiantes de**Sede Bogotá**              |
| OPERADOR | `operador.med@dnamusic.co` | `Oper123!`  | Solo estudiantes de**Sede Medellín**            |

---

## Documentación de la API

Base URL: `http://localhost:3000`

### Health Check

```
GET /health
```

Respuesta: `{ "status": "ok", "timestamp": "..." }`
No requiere autenticación. Útil para monitoring.

---

### Autenticación — `POST /api/auth/login`

```json
// Request
{ "email": "admin@dnamusic.co", "password": "Admin123!" }

// Response 200
{
  "token": "eyJhbGci...",
  "user": { "id": "...", "name": "Administrador DNA Music", "email": "...", "role": "ADMIN", "sedeId": null }
}
```

El token JWT debe enviarse en todas las rutas protegidas como:
`Authorization: Bearer <token>`

---

### Sedes — `/api/sedes`

| Método | Ruta               | Rol requerido   | Descripción                  |
| ------- | ------------------ | --------------- | ----------------------------- |
| GET     | `/api/sedes`     | ADMIN, OPERADOR | Lista todas las sedes activas |
| GET     | `/api/sedes/:id` | ADMIN, OPERADOR | Detalle de una sede           |
| POST    | `/api/sedes`     | ADMIN           | Crear nueva sede              |
| PUT     | `/api/sedes/:id` | ADMIN           | Actualizar sede               |
| DELETE  | `/api/sedes/:id` | ADMIN           | Soft delete de sede           |

**Crear sede — body:**

```json
{ "name": "Sede Barranquilla", "city": "Barranquilla", "address": "Cra 54 #75-23" }
```

---

### Estudiantes — `/api/estudiantes`

| Método | Ruta                     | Rol requerido   | Descripción                               |
| ------- | ------------------------ | --------------- | ------------------------------------------ |
| GET     | `/api/estudiantes`     | ADMIN, OPERADOR | Lista estudiantes (OPERADOR: solo su sede) |
| GET     | `/api/estudiantes/:id` | ADMIN, OPERADOR | Detalle (OPERADOR: solo su sede)           |
| POST    | `/api/estudiantes`     | ADMIN, OPERADOR | Crear estudiante                           |
| PUT     | `/api/estudiantes/:id` | ADMIN, OPERADOR | Actualizar estudiante                      |
| DELETE  | `/api/estudiantes/:id` | ADMIN, OPERADOR | Soft delete                                |

**Crear estudiante — body:**

```json
{
  "fullName": "Ana Sofía Vargas",
  "email": "ana.vargas@email.com",
  "phone": "3001112233",
  "documentId": "1234567890",
  "sedeId": "<id-de-la-sede>",
  "program": "Piano Clásico",
  "status": "ACTIVO"
}
```

> **Nota de seguridad:** si el creador es OPERADOR, el campo `sedeId` del body es ignorado; el sistema usa el `sedeId` del propio token JWT para prevenir escalada de privilegios.

**Estados válidos:** `ACTIVO` | `INACTIVO` | `RETIRADO`

---

### Estadísticas — `/api/stats`

| Método | Ruta           | Rol requerido | Descripción                       |
| ------- | -------------- | ------------- | ---------------------------------- |
| GET     | `/api/stats` | ADMIN         | Estadísticas globales del sistema |

**Respuesta:**

```json
{
  "totalEstudiantes": 6,
  "porEstado": { "ACTIVO": 4, "INACTIVO": 1, "RETIRADO": 1 },
  "porSede": [
    { "sedeId": "...", "sedeName": "Sede Bogotá", "city": "Bogotá", "total": 2, "activos": 2 }
  ],
  "programasTop": [
    { "programa": "Guitarra Clásica", "total": 1 }
  ]
}
```

---

### Códigos de error

| Código | Significado                                                          |
| ------- | -------------------------------------------------------------------- |
| 400     | Datos inválidos (validación Zod)                                   |
| 401     | No autenticado o token inválido/expirado                            |
| 403     | Autenticado pero sin permisos (rol insuficiente o acceso cross-sede) |
| 404     | Recurso no encontrado                                                |
| 409     | Conflicto (email o documento ya registrado)                          |
| 429     | Demasiados intentos (rate limiting)                                  |
| 500     | Error interno del servidor                                           |

---

## Arquitectura del proyecto

```
NodeJS_DNA-Music/
├── api/                          # Backend — Node.js + Express + TypeScript
│   ├── prisma/
│   │   ├── schema.prisma         # Definición del modelo de datos
│   │   └── seed.ts               # Datos iniciales de prueba
│   └── src/
│       ├── domain/               # Capa de dominio — entidades + contratos
│       │   ├── entities/         # Interfaces TypeScript (Sede, User, Student)
│       │   └── repositories/     # Interfaces de repositorio (contratos)
│       ├── application/          # Capa de aplicación — lógica de negocio
│       │   ├── dto/              # Esquemas Zod de validación
│       │   └── use_cases/        # Un archivo por caso de uso
│       ├── infra/                # Capa de infraestructura — detalles técnicos
│       │   ├── adapters/         # Implementaciones Prisma de los repositorios
│       │   ├── config/           # app.ts, env.ts, database.ts
│       │   └── middleware/       # authenticate, authorize, errorHandler
│       └── interfaces/           # Capa de interfaz — HTTP
│           ├── controllers/      # Traducen HTTP ↔ use cases
│           ├── routes/           # Definición de rutas Express
│           └── dependencies/     # container.ts — composición de dependencias
│
└── web/                          # Frontend — React + Vite + Tailwind CSS v4
    └── src/
        ├── context/              # AuthContext, ToastContext
        ├── layouts/              # MainLayout con sidebar responsive
        ├── components/           # Modal, Sidebar, Navbar, StudentTable, etc.
        ├── pages/                # Login, Dashboard, Students, Sedes
        ├── routes/               # AppRouter, ProtectedRoute, AdminRoute
        └── services/             # Clientes HTTP por dominio (api.js base + servicios)
```

### Patrón de capas (Clean Architecture)

```
Interfaces (HTTP) → Application (Use Cases) → Domain (Entities + Repos)
                                                      ↑
                          Infrastructure (Prisma) ────┘
```

La regla de dependencia fluye siempre hacia adentro: **infraestructura depende del dominio, nunca al revés.**
