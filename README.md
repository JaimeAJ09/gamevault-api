# 🎮 GameVault API

GameVault es una API REST desarrollada con Node.js, Express y MongoDB que permite gestionar un catálogo de videojuegos, registrar usuarios, autenticar cuentas y administrar listas personalizadas de videojuegos favoritos.

El proyecto ha sido desarrollado como parte de la formación Full Stack Development de RockTheCode — ThePower.

## Características

- API REST con operaciones CRUD de usuarios y videojuegos.
- Registro e inicio de sesión de usuarios.
- Autenticación mediante JSON Web Tokens (JWT).
- Protección de contraseñas mediante bcrypt.
- Sistema de roles y permisos: `user` y `admin`.
- Subida de imágenes de perfil a Cloudinary.
- Eliminación automática de imágenes al eliminar usuarios.
- Gestión personalizada de videojuegos favoritos.
- Relaciones entre colecciones mediante ObjectId.
- Prevención de referencias duplicadas.
- Incorporación de favoritos sin sobrescribir los existentes.
- Limpieza de referencias al eliminar videojuegos.
- Validación de datos y gestión de errores.
- Seed de videojuegos para inicializar la base de datos.

## Tecnologías utilizadas

| Tecnología | Finalidad |
|---|---|
| Node.js | Entorno de ejecución de JavaScript |
| Express | Desarrollo del servidor y API REST |
| MongoDB Atlas | Base de datos NoSQL en la nube |
| Mongoose | Modelado y gestión de documentos |
| JSON Web Token | Autenticación de usuarios |
| bcryptjs | Hash de contraseñas |
| Cloudinary | Almacenamiento de imágenes |
| Multer | Procesamiento de archivos |
| dotenv | Gestión de variables de entorno |
| CORS | Configuración de acceso entre orígenes |
| Nodemon | Reinicio automático durante el desarrollo |
| Git y GitHub | Control de versiones |

## Estructura del proyecto

```text
node-backend-project/
├── config/
│   ├── cloudinary.js
│   └── db.js
├── controllers/
│   ├── game.js
│   └── user.js
├── middlewares/
│   ├── auth.js
│   └── upload.js
├── models/
│   ├── game.js
│   └── user.js
├── routes/
│   ├── game.js
│   └── user.js
├── seeds/
│   └── games.js
├── utils/
│   └── jwt.js
├── .env.example
├── .gitignore
├── index.js
├── package-lock.json
├── package.json
└── README.md
```

### Organización

- `config/`: configuración de MongoDB Atlas y Cloudinary.
- `controllers/`: lógica de negocio y procesamiento de peticiones.
- `middlewares/`: autenticación, autorización y gestión de archivos.
- `models/`: esquemas de datos definidos mediante Mongoose.
- `routes/`: definición de los endpoints de la API.
- `seeds/`: scripts de inicialización de datos.
- `utils/`: funciones auxiliares para la gestión de tokens JWT.
- `index.js`: punto de entrada de la aplicación.

## Instalación y configuración

### Requisitos previos

- Node.js 20.19 o superior compatible con Mongoose 9.
- npm.
- Una cuenta de MongoDB Atlas.
- Una cuenta de Cloudinary.
- Git.

### 1. Clonar el repositorio

```bash
git clone https://github.com/JaimeAJ09/gamevault-api.git
cd gamevault-api
```

### 2. Instalar las dependencias

```bash
npm ci
```

### 3. Configurar las variables de entorno

Crear un archivo `.env` a partir de `.env.example`:

```bash
cp .env.example .env
```

Completar las siguientes variables con las credenciales correspondientes:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| MONGODB_URI | Cadena de conexión a MongoDB Atlas |
| JWT_SECRET | Clave utilizada para firmar los tokens JWT |
| CLOUDINARY_CLOUD_NAME | Nombre del entorno de Cloudinary |
| CLOUDINARY_API_KEY | Clave de acceso a Cloudinary |
| CLOUDINARY_API_SECRET | Clave secreta de Cloudinary |

La base de datos utilizada durante el desarrollo es `gamevault`.

Para generar una clave JWT segura:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

El archivo `.env` está excluido del control de versiones para proteger las credenciales.

### 4. Iniciar el servidor

Modo desarrollo:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

El servidor estará disponible en:

```text
http://localhost:3000
```

La URL base de la API es:

```text
http://localhost:3000/api
```

Durante el arranque se comprueba la conexión con MongoDB Atlas y Cloudinary.

## Modelos de datos

### User

Representa a los usuarios registrados en la aplicación.

| Campo | Tipo | Descripción |
|---|---|---|
| username | String | Nombre de usuario único |
| email | String | Correo electrónico único |
| password | String | Contraseña protegida mediante bcrypt |
| role | String | Rol `user` o `admin` |
| image | String | URL de la imagen de perfil |
| imageId | String | Identificador de la imagen en Cloudinary |
| favorites | Array de ObjectId | Referencias a videojuegos favoritos |
| createdAt | Date | Fecha de creación |
| updatedAt | Date | Fecha de actualización |

### Game

Representa los videojuegos disponibles en el catálogo.

| Campo | Tipo | Descripción |
|---|---|---|
| title | String | Título del videojuego |
| description | String | Descripción |
| genre | String | Género |
| platforms | Array de String | Plataformas disponibles |
| developer | String | Desarrollador |
| releaseDate | Date | Fecha de lanzamiento |
| image | String | URL opcional de imagen |
| createdAt | Date | Fecha de creación |
| updatedAt | Date | Fecha de actualización |

## Relación entre colecciones

La colección `users` contiene un array denominado `favorites`, cuyos elementos son referencias ObjectId a documentos de la colección `games`.

```text
users
  └── favorites[]
        ├── ObjectId → games
        ├── ObjectId → games
        └── ObjectId → games
```

Mongoose permite recuperar la información completa de los videojuegos mediante:

```javascript
.populate("favorites")
```

Para gestionar las referencias se utilizan los operadores de MongoDB:

- `$addToSet`: añade elementos sin duplicarlos.
- `$each`: permite añadir varios elementos simultáneamente.
- `$pull`: elimina referencias concretas.
- `$in`: comprueba la existencia de varios videojuegos.

Cuando un administrador elimina un videojuego, también se eliminan sus referencias de los arrays de favoritos de los usuarios.

## Autenticación y autorización

La autenticación se realiza mediante JWT.

Al iniciar sesión correctamente, la API devuelve un token con una duración de 24 horas.

Las peticiones protegidas deben incluir la cabecera:

```http
Authorization: Bearer YOUR_TOKEN
```

### Roles

**Usuario (`user`)**

- Registrarse e iniciar sesión.
- Consultar el catálogo de videojuegos.
- Consultar y modificar su perfil.
- Eliminar su propia cuenta.
- Gestionar sus videojuegos favoritos.

**Administrador (`admin`)**

- Dispone de las funcionalidades de un usuario normal.
- Consultar todos los usuarios.
- Consultar, modificar y eliminar otros usuarios.
- Modificar los roles de los usuarios.
- Crear, modificar y eliminar videojuegos.

Todos los usuarios se registran inicialmente con el rol `user`, independientemente del rol enviado en la petición.

Para crear el primer administrador, es necesario registrar un usuario y modificar manualmente su campo `role` a `admin` desde MongoDB Atlas.

Una vez creado el primer administrador, los cambios de rol pueden realizarse mediante el endpoint correspondiente.

## Endpoints de la API

### Servidor

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/` | Público |

### Usuarios

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/users/register` | Público | Registrar usuario |
| POST | `/api/users/login` | Público | Iniciar sesión |
| GET | `/api/users/me` | Autenticado | Consultar perfil propio |
| GET | `/api/users` | Administrador | Consultar todos los usuarios |
| GET | `/api/users/:id` | Propietario o administrador | Consultar usuario |
| PUT | `/api/users/:id` | Propietario o administrador | Actualizar usuario |
| PATCH | `/api/users/:id/role` | Administrador | Modificar rol |
| DELETE | `/api/users/:id` | Propietario o administrador | Eliminar usuario |

### Videojuegos

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/games` | Público | Consultar videojuegos |
| GET | `/api/games/:id` | Público | Consultar videojuego |
| POST | `/api/games` | Administrador | Crear videojuego |
| PUT | `/api/games/:id` | Administrador | Actualizar videojuego |
| DELETE | `/api/games/:id` | Administrador | Eliminar videojuego |

### Favoritos

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/users/me/favorites` | Autenticado | Consultar favoritos |
| POST | `/api/users/me/favorites` | Autenticado | Añadir uno o varios favoritos |
| DELETE | `/api/users/me/favorites/:gameId` | Autenticado | Eliminar un favorito |

Cada usuario gestiona sus propios favoritos mediante su token de autenticación.

## Ejemplos de peticiones

Los siguientes ejemplos utilizan cURL desde la terminal.

### Registrar un usuario

```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "player",
    "email": "player@example.com",
    "password": "ExamplePassword123"
  }'
```

### Registrar un usuario con imagen

```bash
curl -X POST http://localhost:3000/api/users/register \
  -F "username=player2" \
  -F "email=player2@example.com" \
  -F "password=ExamplePassword123" \
  -F "image=@/path/to/avatar.jpg"
```

### Iniciar sesión

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "player@example.com",
    "password": "ExamplePassword123"
  }'
```

### Consultar el perfil propio

```bash
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Actualizar un usuario

```bash
curl -X PUT http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"username":"newPlayerName"}'
```

### Modificar el rol de un usuario

```bash
curl -X PATCH http://localhost:3000/api/users/USER_ID/role \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role":"admin"}'
```

### Consultar videojuegos

```bash
curl http://localhost:3000/api/games
```

### Crear un videojuego

```bash
curl -X POST http://localhost:3000/api/games \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Terraria",
    "description": "A sandbox adventure game.",
    "genre": "Sandbox",
    "platforms": ["PC", "PlayStation", "Xbox"],
    "developer": "Re-Logic",
    "releaseDate": "2011-05-16"
  }'
```

### Actualizar un videojuego

```bash
curl -X PUT http://localhost:3000/api/games/GAME_ID \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description":"Updated game description."}'
```

### Añadir videojuegos favoritos

```bash
curl -X POST http://localhost:3000/api/users/me/favorites \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "gameIds": ["GAME_ID_1", "GAME_ID_2"]
  }'
```

Los identificadores deben sustituirse por ObjectId reales de videojuegos existentes.

La operación conserva los favoritos anteriores y evita añadir referencias duplicadas. Si alguno de los videojuegos no existe, la petición se rechaza antes de modificar el array.

### Consultar favoritos

```bash
curl http://localhost:3000/api/users/me/favorites \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Eliminar un favorito

```bash
curl -X DELETE http://localhost:3000/api/users/me/favorites/GAME_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Eliminar un videojuego

```bash
curl -X DELETE http://localhost:3000/api/games/GAME_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

Esta operación también elimina las referencias al videojuego de los usuarios que lo tengan como favorito.

### Eliminar un usuario

```bash
curl -X DELETE http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Si el usuario tiene una imagen de perfil almacenada en Cloudinary, también se solicita su eliminación.

## Gestión de imágenes con Cloudinary

La API permite adjuntar opcionalmente una imagen durante el registro de un usuario.

El middleware utiliza Multer para procesar los archivos recibidos mediante `multipart/form-data`.

Restricciones:

- Formatos permitidos: JPG, JPEG, PNG y WebP.
- Tamaño máximo: 5 MB.
- Una imagen por petición.
- Almacenamiento temporal en memoria.
- Subida a Cloudinary en la carpeta `gamevault/users`.

En MongoDB se almacena la URL de la imagen y su identificador de Cloudinary, no el archivo binario.

Cuando se elimina un usuario, se elimina también su imagen de Cloudinary. Si el registro falla después de subir una imagen, se intenta eliminar el archivo para evitar imágenes huérfanas.

## Seed de videojuegos

El proyecto incluye un script para inicializar la colección `games` con diez videojuegos:

1. Red Dead Redemption 2.
2. Minecraft.
3. Elden Ring.
4. Grand Theft Auto V.
5. The Witcher 3: Wild Hunt.
6. Cyberpunk 2077.
7. God of War.
8. Hollow Knight.
9. The Last of Us Part II.
10. Ghost of Tsushima.

Para ejecutar el seed:

```bash
npm run seed
```

El script comprueba si cada videojuego ya existe mediante su título antes de insertarlo.

Puede ejecutarse consecutivamente sin duplicar los datos iniciales ni eliminar documentos existentes. De esta forma se conservan los identificadores y las relaciones con los usuarios.

## Códigos de respuesta HTTP

| Código | Significado |
|---|---|
| 200 | Operación realizada correctamente |
| 201 | Recurso creado correctamente |
| 400 | Petición o datos inválidos |
| 401 | Autenticación requerida o inválida |
| 403 | Permisos insuficientes |
| 404 | Recurso no encontrado |
| 409 | Conflicto por datos duplicados |
| 500 | Error interno del servidor |
| 502 | Error de comunicación con un servicio externo |

## Seguridad y validaciones

Durante el desarrollo se han incorporado las siguientes medidas:

- Hash de contraseñas mediante bcrypt.
- Exclusión de contraseñas en las consultas habituales.
- Autenticación mediante JWT con expiración.
- Verificación de roles y propiedad de recursos.
- Validación de identificadores ObjectId.
- Validación de correo electrónico y contraseña.
- Prevención de usuarios duplicados.
- Protección frente a modificaciones no autorizadas de roles.
- Restricción de los campos permitidos en las actualizaciones.
- Validación del tamaño y formato de imágenes.
- Prevención de referencias duplicadas.
- Protección de credenciales mediante variables de entorno.

## Pruebas realizadas

La API ha sido validada manualmente mediante cURL, MongoDB Atlas y Cloudinary.

Durante el desarrollo se han realizado más de 100 comprobaciones funcionales, incluyendo:

- Registro e inicio de sesión.
- Autenticación y autorización.
- Gestión de roles.
- CRUD de usuarios.
- CRUD de videojuegos.
- Subida y eliminación de imágenes.
- Validación de archivos.
- Gestión de favoritos.
- Prevención de duplicados.
- Conservación de referencias existentes.
- Aislamiento de favoritos entre usuarios.
- Limpieza de referencias al eliminar videojuegos.
- Ejecuciones consecutivas del seed.

También se ha ejecutado:

```bash
npm audit
```

En la revisión final de dependencias no se han detectado vulnerabilidades conocidas.

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor |
| `npm run dev` | Inicia el servidor con Nodemon |
| `npm run seed` | Inicializa el catálogo de videojuegos |

## Alcance del proyecto

GameVault es un proyecto académico centrado en el desarrollo de una API REST y la integración de servicios externos.

La validación realizada corresponde a pruebas funcionales manuales. No incluye una suite automatizada de pruebas, pruebas de carga ni simulaciones exhaustivas de concurrencia o fallos de servicios externos.

## Entrega y evaluación académica

Para facilitar la corrección de la práctica, se proporciona un archivo ZIP con el código fuente completo y el archivo `.env` configurado.

Por motivos de seguridad, las credenciales de MongoDB Atlas y Cloudinary no se incluyen en el repositorio público de GitHub.

La base de datos se encuentra configurada y contiene un catálogo inicial de diez videojuegos, además de dos cuentas de prueba:

- Una cuenta con rol `user`.
- Una cuenta con rol `admin`.

Las credenciales de estas cuentas se facilitan de forma privada junto con la entrega en el campus.

Para ejecutar el proyecto desde el archivo ZIP, únicamente es necesario descomprimirlo y ejecutar:

```bash
npm ci
npm run dev
```

No es necesario disponer de una cuenta propia en MongoDB Atlas ni en Cloudinary.

La API estará disponible en `http://localhost:3000/api`.

El catálogo de videojuegos ya está inicializado, por lo que no es necesario ejecutar el seed. No obstante, se puede ejecutar mediante `npm run seed` sin duplicar los videojuegos existentes.

## Autor

**Jaime Álvarez Jiménez**

Estudiante de Full Stack Development.

- GitHub: https://github.com/JaimeAJ09
- Formación: RockTheCode — ThePower

---

Proyecto desarrollado con fines educativos.