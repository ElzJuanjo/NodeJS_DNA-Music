# Análisis Técnico — DNA Music

Este documento justifica cada decisión de diseño importante del sistema.

---

## 1. Arquitectura general: Clean Architecture (Hexagonal)

### Decisión

El backend está organizado en cuatro capas concéntricas:

```
domain → application → infra → interfaces
```

### Por qué

La **regla de dependencia** de Clean Architecture establece que el código fuente solo puede apuntar hacia adentro. Esto significa:

- `domain` no conoce a Express, ni a Prisma, ni a ninguna librería externa.
- Los `use_cases` dependen de interfaces (`IStudentRepository`), no de implementaciones concretas.
- Si mañana reemplazamos PostgreSQL por MongoDB, solo cambia la capa `infra/adapters/`. El dominio y la lógica de negocio no se tocan.

### Beneficio concreto en este proyecto

Para añadir estudiantes sin romper lo ya construido, la arquitectura lo permitió sin modificar autenticación ni sedes: simplemente se agregó el caso de uso `CreateStudentUseCase`, su repositorio Prisma, y se conectó en `container.ts`.

---

## 2. Principio de Inversión de Dependencias (DIP)

### Decisión

Cada use case recibe su repositorio mediante **inyección de dependencias** en el constructor:

```typescript
export class CreateStudentUseCase {
  constructor(private readonly studentRepo: IStudentRepository) {}
}
```

### Por qué

Sin DIP, el use case tendría que instanciar `new PrismaStudentRepository()` internamente. Esto crea un acoplamiento fuerte: el use case sabe que existe Prisma. Con DIP:

1. El use case solo conoce el contrato (`IStudentRepository`).
2. La implementación concreta se decide en `container.ts`, el único lugar donde se ensamblan las dependencias.
3. En tests unitarios, se puede inyectar un mock del repositorio sin levantar base de datos.

---

## 3. Autenticación con JWT stateless

### Decisión

Autenticación basada en **JSON Web Tokens (JWT)** firmados con HS256.

El payload del token contiene: `{ sub, email, role, sedeId }`.

### Por qué

- **Stateless:** el servidor no necesita una sesión en memoria ni en BD para validar. Cada request lleva su propio contexto en el token.
- **Escalabilidad horizontal:** múltiples instancias del servidor pueden validar el mismo token sin compartir estado.
- **sedeId en el payload:** permite que el middleware valide permisos cross-sede *sin una consulta adicional a la BD* por request.

### Por qué NO sessions/cookies

Las sessions requieren almacenamiento compartido (Redis, BD) entre instancias. Para una API REST que puede escalar, JWT es la opción correcta.

---

## 4. Prevención de Timing Attacks en el login

### Decisión

El `LoginUseCase` siempre ejecuta `bcrypt.compare`, exista o no el usuario en la base de datos:

```typescript
const DUMMY_HASH = "$2a$12$LQv3c1yqBWVHxkd0LHAkCO...";

const hashToCompare = user?.passwordHash ?? DUMMY_HASH;
const passwordMatches = await bcrypt.compare(dto.password, hashToCompare);

if (!user || !passwordMatches) {
  throw new UnauthorizedError("Credenciales inválidas");
}
```

### Por qué

Sin esta protección:

- Email inexistente → retorna en ~1ms (sin bcrypt)
- Email existente → retorna en ~80ms (con bcrypt)

Un atacante que mida tiempos de respuesta puede determinar qué emails existen en el sistema (user enumeration). Con el `DUMMY_HASH`, **siempre tardamos ~80ms** independientemente de si el email existe.

---

## 5. bcrypt con cost factor 12

### Decisión

`bcrypt.hash(password, 12)` para todos los passwords almacenados.

### Por qué

El cost factor define cuántas iteraciones aplica el algoritmo (2^12 = 4096). A mayor cost factor:

- Más tiempo para hacer un hash (~80ms en hardware moderno)
- Más difícil crackear con fuerza bruta (atacante también tarda 80ms por intento)

**Cost factor 10** es el mínimo aceptable en producción. **12** es el estándar recomendado actualmente. No usamos 14+ porque el seed tardaría demasiado y el login percibiría latencia.

---

## 6. Rate Limiting en rutas de autenticación

### Decisión

`express-rate-limit` aplicado **solo** a `/api/auth/*`, con 10 intentos por ventana de 15 minutos.

### Por qué

- Mitiga ataques de fuerza bruta contra contraseñas.
- Se aplica solo a auth porque aplicarlo a todas las rutas causaría falsos positivos en operaciones legítimas de alto volumen.
- La ventana de 15 minutos (900,000ms) es el estándar OWASP para protección de login.

---

## 7. Soft Delete

### Decisión

Los modelos `Sede` y `Student` tienen campo `deletedAt DateTime?`. Las queries siempre filtran `where: { deletedAt: null }`.

### Por qué

- **Trazabilidad:** los datos eliminados no desaparecen físicamente. Pueden auditarse, recuperarse.
- **Integridad referencial:** si un estudiante está "eliminado" pero tiene registros históricos en otros sistemas, no se rompen relaciones.
- **Reversibilidad:** un error de eliminación se puede corregir sin restore de BD.

El modelo `User` no tiene soft delete porque la prueba no lo requería y agregar complejidad innecesaria viola el principio de YAGNI (*You Aren't Gonna Need It*).

---

## 8. Aislamiento de datos por rol (RBAC + Data Isolation)

### Decisión

Un OPERADOR solo puede ver, crear, editar y eliminar estudiantes de **su propia sede**.

Esto se implementa en la **capa de use cases**, no en middleware ni en rutas.

Caso crítico en `CreateStudentUseCase`:

```typescript
if (requester.role === "OPERADOR") {
  sedeId = requester.sedeId; // ignora el sedeId del body → previene escalada de privilegios
}
```

### Por qué implementarlo en use cases y no en el router

- El router no tiene contexto de negocio; solo sabe de HTTP.
- Si la lógica está en el router, duplicas código si añades otro canal (CLI, cron job, WebSocket).
- El use case es la única fuente de verdad para las reglas de negocio.

### Por qué sobrescribir sedeId del body en lugar de validarlo

Validar (`if dto.sedeId !== requester.sedeId throw 403`) todavía permite que el cliente sepa qué sedeIds existen (oracle de información). Sobrescribir silenciosamente es más seguro: el operador no puede ni saber si intentó asignar a otra sede.

---

## 9. Prevención de N+1 en estadísticas

### Decisión

El endpoint `/api/stats` ejecuta exactamente **3 queries en paralelo** con `Promise.all`:

```typescript
const [byStatus, sedesConEstudiantes, byProgram] = await Promise.all([
  prisma.student.groupBy({ by: ["status"], ... }),
  prisma.sede.findMany({ select: { students: true }, ... }),
  prisma.student.groupBy({ by: ["program"], orderBy: { _count: desc }, take: 5 }),
]);
```

### Por qué no hacer una query por sede

Si hay 10 sedes, el enfoque ingenuo haría 1 (lista sedes) + 10 (count por sede) = 11 queries. Con `findMany` + `select: { students: ... }` Prisma genera un único JOIN. Las 3 queries corren en paralelo → latencia total = max(t1, t2, t3), no t1+t2+t3.

---

## 10. Singleton de Prisma Client

### Decisión

El cliente Prisma se almacena en `globalThis.__prisma` en desarrollo:

```typescript
export const prisma =
  globalThis.__prisma ?? (globalThis.__prisma = new PrismaClient());
```

### Por qué

En desarrollo, `nodemon` recarga el módulo `database.ts` en cada cambio de archivo. Sin el singleton, cada recarga crea una nueva conexión al pool de PostgreSQL. Después de ~10 recargas, se agota el límite de conexiones (`too many clients`). `globalThis` persiste entre recargas de módulos, por eso es el lugar correcto para cachear la instancia.

---

## 11. Fail Fast en variables de entorno

### Decisión

`env.ts` llama a `requireEnv("DATABASE_URL")` y `requireEnv("JWT_SECRET")` al iniciar:

```typescript
function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}
```

### Por qué

Sin esto, el servidor arranca y falla en el primer request que necesite la BD o JWT — un error críptico a destiempo. Con Fail Fast, el error es inmediato, descriptivo, y en el lugar correcto: el startup. En producción, si el deploy omitió una variable de entorno, el servidor no arranca (y el orchestrador lo detecta).

---

## 12. Proxy Vite para evitar CORS en desarrollo

### Decisión

`vite.config.js` configura:

```js
server: {
  proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
}
```

### Por qué

En desarrollo, el frontend corre en `localhost:5173` y la API en `localhost:3000`. El browser bloquea requests cross-origin sin cabeceras CORS apropiadas. Con el proxy de Vite, **el browser hace requests a su propio origen** (`localhost:5173/api/...`) y Vite los reenvía a Express. Sin CORS del lado del browser, sin configuración extra en el backend para dev. En producción, la variable `FRONTEND_URL` configura el origen permitido en Express.
