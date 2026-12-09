# NutriPlan

App de dietas personalizadas: un **Core** para el cliente (perfil,
registro de peso, diario de comidas con cálculo automático de calorías y
macros, y una recomendación diaria) alimentado por una **Administración**
(CRUD de los 6 catálogos: Usuarios, Alimentos, Categorías de alimentos,
Objetivos, Condiciones médicas y Alergias).

El análisis original (ERD, clases, casos de uso, wireframes) ya fue
aprobado y entregado aparte como documento de análisis; este repositorio
es la implementación: Administración + Core del cliente, en el mismo
proyecto AdonisJS.

## Catálogos administrados

| Catálogo | Qué alimenta en el Core |
|---|---|
| **Usuarios** | Clientes, nutricionistas y administradores. Cada cliente recibe un plan semanal. |
| **Categorías de alimentos** | Jerarquía padre → subcategoría (ej. Proteínas → Carnes rojas). |
| **Alimentos** | Macros (calorías, proteína, carbs, grasa), sodio, purinas y alergias que contiene. |
| **Objetivos** | Factor de ajuste calórico y proteína por kg según el objetivo del cliente. |
| **Condiciones médicas** | Tope diario de sodio (hipertensión) o purinas (gota). |
| **Alergias** | Excluyen automáticamente los alimentos vinculados. |

## Core del cliente

Un usuario con rol **CLIENTE** usa, aparte de la Administración, estas
pantallas (menú lateral cuando inicia sesión):

- **Mi perfil** (`/cliente/perfil`): elige su objetivo, marca sus
  condiciones médicas y alergias, e ingresa su altura. Todo con
  `<select>`/checkboxes sobre los catálogos de la Administración, nunca
  texto libre.
- **Mi peso** (`/cliente/pesos`): registra su peso de hoy. Un registro
  por día — si vuelve a registrar el mismo día, se actualiza en vez de
  duplicarse (así se "actualiza periódicamente"). Además de su peso
  actual, en **Mi perfil** puede poner un **peso meta**, que junto a
  este histórico alimenta la proyección del Dashboard.
- **Mi actividad** (`/cliente/actividad`): registra cuántos pasos dio
  hoy (mismo patrón de un registro por día). Las calorías quemadas se
  estiman a partir del peso más reciente y se suman a la meta diaria
  disponible (ver fórmula abajo).
- **Diario de comidas** (`/cliente/comidas`): registra qué comió (con
  un dropdown de 3 niveles — categoría → subcategoría → alimento,
  reutilizando el mismo catálogo de Alimentos) y cuántos gramos. Se
  calculan automáticamente las calorías, proteína, carbohidratos y
  grasa de esa entrada y se suman al total del día.
- **Dashboard** (`/dashboard`): resume el día — calorías y macros
  consumidos vs. su meta diaria (ajustada por las calorías quemadas
  caminando), más una recomendación por reglas (nunca IA): cuánto le
  falta/sobró de calorías y proteína, una alerta si superó el tope de
  sodio o purinas de alguna de sus condiciones, y, si puso un peso
  meta, una **proyección**: a qué ritmo (kg/semana) viene bajando o
  subiendo de peso según su histórico, y en cuántas semanas llegaría a
  su meta si sigue así (con un aviso si ese ritmo es más rápido de lo
  recomendado).

La meta diaria se calcula en
[`app/services/nutrition_calculator.ts`](app/services/nutrition_calculator.ts)
con una fórmula simple y documentable (sin pedir sexo/edad):

- **Calorías** = peso (kg) × 24 × 1.2 (factor de actividad sedentaria
  fijo) × `calorieAdjustmentFactor` del objetivo elegido.
- **Proteína** = peso (kg) × `proteinFactorPerKg` del objetivo.
- **Carbohidratos y grasa**: se reparten las calorías restantes (una
  vez cubierta la proteína) en un ratio fijo ~50 % / ~30 % del total
  calórico.
- **Calorías quemadas por actividad** = pasos del día × 0.0005 × peso
  (kg) — aproximación de ~35 kcal cada 1000 pasos para 70 kg. Se suman
  a la meta de calorías del día (caminar más da margen para comer más).
- **Proyección hacia el peso meta**: con al menos 2 registros de peso
  en al menos 3 días de diferencia, se calcula la pendiente
  (kg/día) entre el primer y el último registro y se extrapola hasta
  el peso meta. Si la tendencia no va hacia la meta, se avisa en vez de
  dar una fecha.

Ambos campos (`calorieAdjustmentFactor`, `proteinFactorPerKg`) son
exactamente los que ya existen en el catálogo **Objetivos** de la
Administración — por eso ese catálogo los tiene.

## Requisitos de la administración (consigna del docente)

Este proyecto cumple explícitamente los 3 puntos pedidos:

1. **Validación en backend de un dato sensible.**
   El dato sensible es la **cédula ecuatoriana** del usuario. Se valida
   con el algoritmo oficial (provincia 01–24, tercer dígito ≤ 5, dígito
   verificador módulo 10) en una regla VineJS del lado del servidor —
   [`app/validators/rules/cedula_ecuatoriana.ts`](app/validators/rules/cedula_ecuatoriana.ts) —
   nunca solo en JavaScript del navegador. Una cédula con dígito
   verificador incorrecto es rechazada por el servidor antes de llegar a
   la base de datos, incluso si se envía la petición HTTP directamente
   sin pasar por el formulario.

2. **Referencias a otra tabla mediante dropdown dependiente, no texto
   libre.**
   El ejemplo del docente fue país → provincia → ciudad; aquí el
   equivalente es **categoría → subcategoría** en el formulario de
   Alimentos ([`resources/views/pages/admin/foods/create.edge`](resources/views/pages/admin/foods/create.edge)):
   al elegir la categoría padre (ej. "Proteínas"), el segundo `<select>`
   se recarga dinámicamente (Alpine.js) solo con sus subcategorías (ej.
   "Carnes rojas", "Pescados y mariscos"). El id de la categoría nunca se
   escribe a mano. El rol de un Usuario y la categoría padre de una
   Categoría de alimentos también usan `<select>`, nunca un input de
   texto para una FK.

3. **Código versionado en Git con README, y desplegado.**
   Este repositorio, desplegado en Render (ver sección
   [Despliegue](#despliegue)).

## Stack técnico

- **Backend:** [AdonisJS 6](https://adonisjs.com) (kit *hypermedia*, Edge templates)
- **ORM:** Lucid
- **Base de datos:** PostgreSQL
- **Validación:** VineJS (reglas propias + reglas conscientes de la BD)
- **Autenticación:** sesiones (`@adonisjs/auth`, hash scrypt)
- **Frontend:** Edge + Alpine.js (sin framework JS pesado)

## Estructura relevante

```
app/
  controllers/admin/      Controladores de los 6 catálogos
  controllers/client/     Perfil, peso, actividad (pasos), diario de comidas
  controllers/dashboard_controller.ts   Resumen del día (o bienvenida si no es cliente)
  middleware/
    admin_only_middleware.ts     Restringe /admin al rol ADMIN
    cliente_only_middleware.ts   Restringe /cliente al rol CLIENTE
  models/                 Modelos Lucid (escritos a mano, sin auto-generación)
  services/
    nutrition_calculator.ts   Metas diarias + recomendación por reglas (sin IA)
  validators/
    rules/cedula_ecuatoriana.ts   Validación backend del dato sensible
database/
  migrations/             13 tablas
  seeders/                Datos de demo (roles, catálogos, 1 admin + 1 cliente)
resources/views/
  pages/admin/            Vistas de cada catálogo (index/create/edit)
  pages/client/           Perfil, peso, diario de comidas
  pages/dashboard.edge    Resumen del día del cliente
  partials/admin_sidebar.edge    Navegación del módulo de administración
  partials/client_sidebar.edge   Navegación del Core del cliente
start/routes.ts           /admin/* (rol ADMIN) y /cliente/* (rol CLIENTE)
```

## Requisitos previos

- Node.js 20+
- PostgreSQL 14+

## Instalación

```bash
git clone https://github.com/Jay3azy/FitPlan.git
cd FitPlan
npm install
cp .env.example .env
```

Edita `.env` con los datos de tu PostgreSQL local:

```
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_password
DB_DATABASE=nutriplan
```

Genera una `APP_KEY` si `.env.example` no trae una:

```bash
node ace generate:key
```

## Migraciones y datos de demo

```bash
node ace migration:run
node ace db:seed
```

Esto crea las 13 tablas y las deja pobladas con: 3 roles, 13 categorías
de alimentos (4 padres + 9 subcategorías), 3 objetivos, 2 condiciones
médicas, 4 alergias y **2 usuarios de prueba**:

| Campo | Admin | Cliente |
|---|---|---|
| Email | `admin@nutriplan.test` | `cliente@nutriplan.test` |
| Contraseña | `Admin1234` | `Cliente1234` |
| Cédula | `1712345675` | `1710034065` |
| Rol | ADMIN | CLIENTE |

(Ambas cédulas son válidas según el algoritmo oficial, para poder editar
esos usuarios desde la Administración sin fallar la validación.)

Además, [`database/seeders/food_seeder.ts`](database/seeders/food_seeder.ts)
precarga **24 alimentos** (2-3 por cada subcategoría, con valores
nutricionales de referencia aproximados) para que el Diario de comidas
del cliente funcione desde el primer arranque, sin tener que crear nada
a mano primero. Para el video, de todas formas crea al menos un
alimento nuevo desde **Administración → Alimentos** para demostrar en
vivo el dropdown dependiente (categoría → subcategoría).

## Ejecutar en desarrollo

```bash
node ace serve --watch
```

La app queda en `http://localhost:3333`.

- Inicia sesión como **admin** para entrar a **Administración** y crear
  los catálogos (empieza por un par de Alimentos, ya que el diario de
  comidas del cliente los necesita).
- Inicia sesión como **cliente** para usar el Core: completa **Mi
  perfil** (objetivo + altura, opcionalmente condiciones/alergias),
  registra tu peso en **Mi peso**, y ya puedes usar el **Diario de
  comidas**; el **Dashboard** resume el día apenas tengas peso + objetivo
  guardados.

## Despliegue

Desplegado en **Render** (Web Service, Node) con base de datos
**PostgreSQL en Neon**, igual que `inventario-mvc`.

**URL:** https://nutriplan-admin-28dl.onrender.com

El repo incluye [`render.yaml`](render.yaml) con el build/start ya
configurados:

```
buildCommand: npm ci --include=dev && node ace codegen && node ace build
startCommand: cd build && npm ci --omit=dev && node ace.js migration:run --force && node ace.js db:seed && node bin/server.js
```

El `startCommand` corre las migraciones y los seeders en cada arranque
(son idempotentes: `updateOrCreateMany` no duplica nada), así la base de
datos de Neon siempre queda con la estructura y los datos de demo
listos.

### Pasos para desplegar

1. **Neon** (https://neon.tech): crear un proyecto nuevo → copiar los
   datos de conexión (host, usuario, contraseña, nombre de la base,
   puerto 5432). Neon requiere SSL.
2. **Render** (https://render.com), con GitHub ya conectado:
   **New → Blueprint** → seleccionar el repo `Jay3azy/FitPlan` → Render
   detecta `render.yaml` automáticamente.
3. Completar las variables de entorno marcadas como privadas en el
   blueprint:

   | Variable | Valor |
   |---|---|
   | `APP_KEY` | `wxY9fqg-QDhj0XYRNAMcdcVdX-PtKJWh` (o generar una propia con `node ace generate:key --show`) |
   | `APP_URL` | la URL pública que Render asigna al servicio (ej. `https://nutriplan-admin.onrender.com`) |
   | `DB_HOST` | host de Neon |
   | `DB_USER` | usuario de Neon |
   | `DB_PASSWORD` | contraseña de Neon |
   | `DB_DATABASE` | nombre de la base en Neon |

   `DB_PORT=5432` y `DB_SSL=true` ya vienen definidos en el blueprint.
4. Deploy. Render corre el build, las migraciones y los seeders
   automáticamente; cuando termine, la app queda disponible en la URL
   del servicio con el mismo usuario admin de demo de la tabla de
   arriba.

## Video explicativo

_Pendiente — enlace al video (Loom/YouTube) explicando la
Administración, el Core del cliente, y cómo uno alimenta al otro._
