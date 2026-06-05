# Respuestas — Git y Control de Versiones

---

## 1. ¿Qué es Git y para qué sirve?

Git es un **sistema de control de versiones distribuido**. Permite registrar el historial completo de cambios de un proyecto, trabajar en paralelo con otros desarrolladores y revertir el código a cualquier estado anterior.

La característica clave es que es **distribuido**: cada desarrollador tiene una copia completa del repositorio (no solo los archivos actuales, sino toda la historia). Esto significa que se puede trabajar sin conexión y que no hay un único punto de fallo.

---

## 2. Diferencia entre `git merge` y `git rebase`

Ambos integran cambios de una rama en otra, pero de formas diferentes.

### `git merge`
Crea un **commit de fusión** (merge commit) que une los historiales de las dos ramas:

```
main:    A → B → C ────────────── M
feature:           D → E → F ──╯
```
El historial es honesto: muestra exactamente cuándo y cómo se unieron las ramas. Pero el grafo se vuelve no lineal.

### `git rebase`
**Reescribe** los commits de la rama feature como si hubieran partido del último commit de main:

```
main:    A → B → C
feature antes:       D → E → F
feature después:              D' → E' → F'   (nuevos commits, mismo contenido)
```

El historial queda lineal y limpio, pero los commits son reescritos (nuevos SHAs).

### ¿Cuándo usar cada uno?
| Situación | Recomendación |
|---|---|
| Integrar una feature terminada a `main` | `merge` (preserva el contexto de cuándo se desarrolló) |
| Actualizar una rama local con los últimos cambios de `main` | `rebase` (historial limpio, sin merge commits innecesarios) |
| Rama que ya fue pushed a remote y otros la usan | **Nunca rebase** (reescribir commits públicos rompe el historial de otros) |

> **Regla de oro:** rebase en ramas locales, merge para integraciones públicas.

---

## 3. ¿Qué es un branch (rama)?

Una rama es un **puntero móvil a un commit**. Permite desarrollar features, corregir bugs o experimentar de forma aislada sin afectar el código en producción.

Técnicamente, `git branch feature/login` crea solo un archivo en `.git/refs/heads/feature/login` con el SHA del commit actual. Es una operación O(1) — casi instantánea, sin copiar archivos.

---

## 4. ¿Qué estrategia de ramas se usó en este proyecto?

Se usó una versión simplificada de **trunk-based development** dado que el proyecto lo desarrolla una sola persona:

- **`main`**: rama principal, siempre en estado desplegable.
- Un commit por sprint completado, con mensaje convencional descriptivo.

Si el equipo fuera más grande, la estrategia sería **GitFlow**:
- `main`: producción
- `develop`: integración continua
- `feature/*`: nuevas funcionalidades
- `hotfix/*`: correcciones urgentes en producción
- `release/*`: preparación de una versión

---

## 5. ¿Qué son los Conventional Commits?

Es una convención para escribir mensajes de commit legibles por humanos y máquinas. El formato es:

```
<tipo>[alcance opcional]: <descripción>
```

### Tipos principales

| Tipo | Cuándo usarlo |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de bug |
| `docs` | Solo documentación |
| `refactor` | Cambio de código sin nueva funcionalidad ni bug fix |
| `test` | Agregar o corregir tests |
| `chore` | Tareas de mantenimiento (deps, config) |
| `style` | Cambios de formato (sin lógica) |

### Ejemplo del historial de este proyecto

```
feat(auth): JWT login con timing attack prevention
feat(sedes): CRUD con soft delete y validación Zod
feat(estudiantes): aislamiento por sede en use cases
feat(stats): estadísticas globales con 3 queries en paralelo
feat(frontend): dashboard React con sidebar responsive
```

### Por qué importa
- Permite generar `CHANGELOG.md` automáticamente con herramientas como `semantic-release`.
- Un PR reviewer puede entender el alcance de un cambio con solo leer el título del commit.
- El tipo `feat` + `BREAKING CHANGE` activa un bump de versión major en semver automático.

---

## 6. Diferencia entre `git pull` y `git fetch`

### `git fetch`
Descarga los cambios del remoto **sin modificar** el working directory ni el HEAD local:

```bash
git fetch origin
# origin/main se actualiza, pero tu main local no cambia
```

### `git pull`
Es un `fetch` seguido de un `merge` (o `rebase` con `--rebase`):

```bash
git pull origin main
# = git fetch origin main + git merge origin/main
```

### Cuándo usar cada uno
`git fetch` es más seguro cuando quieres ver qué cambios hay antes de integrarlos (`git log origin/main`). `git pull` es conveniente cuando confías en que los cambios son seguros de integrar directamente.

---

## 7. ¿Qué es `git stash`?

`git stash` guarda los cambios no commiteados en una pila temporal para limpiar el working directory sin perder el trabajo:

```bash
git stash          # Guarda los cambios
git checkout main  # Cambia de rama sin conflictos
git stash pop      # Recupera los cambios donde se dejaron
```

Es útil cuando necesitas cambiar de contexto urgentemente (un hotfix) sin perder trabajo en progreso.

---

## 8. ¿Qué es `git cherry-pick`?

Aplica un commit específico (por su SHA) a la rama actual, sin traer toda la rama de origen:

```bash
git cherry-pick a1b2c3d
```

**Caso de uso:** se hizo un hotfix en `main` y necesitas ese mismo fix en la rama `develop` sin mergear todo `main`.

---

## 9. ¿Qué hace `git reset` y cuáles son sus modos?

`git reset` mueve el HEAD a un commit anterior. Tiene tres modos:

| Modo | Working directory | Staging area | Cuándo usarlo |
|---|---|---|---|
| `--soft` | Sin cambios | Sin cambios | Deshacer el commit pero mantener todo staged |
| `--mixed` (default) | Sin cambios | Se limpia | Deshacer commit y unstage, pero conservar archivos |
| `--hard` | **Se pierden los cambios** | Se limpia | Descartar todo definitivamente |

> `--hard` es **destructivo e irreversible** si los commits no fueron pushed.

---

## 10. ¿Qué es un `.gitignore`?

Un archivo que le indica a Git qué archivos y carpetas **no rastrear**. Los casos típicos:

```gitignore
node_modules/     # Dependencias (se instalan con npm install, no se versionan)
dist/             # Código compilado (se genera con npm run build)
.env              # Variables de entorno (contienen secretos)
*.log             # Logs generados en runtime
```

**Por qué no versionar `.env`:** contiene `JWT_SECRET`, `DATABASE_URL` con credenciales. Si se pushea a un repositorio público (o privado con muchos colaboradores), es una fuga de seguridad crítica.

---

## 11. Historial de commits de este proyecto

```
a67f7bf feat(frontend): dashboard React responsive con sidebar drawer
99f440b feat(stats): estadísticas globales con groupBy y Promise.all
4301592 feat(estudiantes): CRUD con aislamiento por sede (RBAC en use cases)
38e4649 feat(sedes): CRUD completo con soft delete
666bd21 feat(auth): JWT login, bcrypt cf=12, rate limiting, timing attack prevention
0fd240c feat(db): schema Prisma con Sede, User, Student, enums Role y StudentStatus
49b38f1 chore: estructura inicial del proyecto (Clean Architecture)
```

Cada commit representa un sprint completo y funcional — el repositorio es desplegable en cualquier punto del historial.
