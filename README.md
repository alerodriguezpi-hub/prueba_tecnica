# prueba_tecnica# Country Explorer - Convocatoria

## Objetivo del proyecto

El objetivo fue construir una aplicación llamada "Country Explorer" que permitiera visualizar, filtrar y ordenar información de países desde frontend y backend, siguiendo la arquitectura React -> NestJS -> REST Countries. 

## ¿Qué se hizo?

Se desarrolló una solución compuesta por dos partes: 

- Backend en NestJS que consume la API pública REST Countries (versión 5). 
- Endpoint propio `/countries` con soporte para:
  - búsqueda por nombre,
  - filtro por región,
  - ordenamiento por nombre,
  - ordenamiento por población.
- Frontend en React que consume exclusivamente el backend propio, sin consultar directamente la API pública.
- Interfaz visual con tarjetas por país mostrando bandera, nombre, capital, región y población.
- Búsqueda en tiempo real, filtro por región y opciones de ordenamiento A-Z, Z-A, mayor población y menor población.

## ¿Cómo se hizo?

La solución se construyó con una arquitectura separada entre frontend y backend.

### Backend

El backend fue desarrollado con NestJS. Su función principal es actuar como capa intermedia entre el frontend y la API pública REST Countries.

Flujo del backend:

1. Recibe peticiones desde el frontend en el endpoint `GET /countries`.
2. Consulta la API pública REST Countries.
3. Transforma la respuesta para dejar solo los campos necesarios:
   - `name`
   - `capital`
   - `region`
   - `population`
   - `flag` #bandera
4. Aplica filtros y ordenamientos según los query params enviados por el frontend.

### Frontend

El frontend fue desarrollado con React. 

Características implementadas en el frontend:
- Renderizado dinámico de tarjetas de países.
- Input de búsqueda.
- Select para filtrar por región.
- Select para ordenar por nombre o población.
- Interfaz visual con un diseño limpio y moderno.

## ¿Cómo se usa?

### 1. Clonar el repositorio

### 2. Ejecutar el backend

El backend usa la **versión 5 de REST Countries**, que exige una clave. Las versiones 1 a 4 fueron dadas de baja y ya no devuelven datos.

1. Crear una clave gratuita en https://restcountries.com/sign-up (el plan gratuito da 1.000 consultas al mes).
2. Copiar `country-explorer-backend/.env.example` como `country-explorer-backend/.env` y pegar la clave en `REST_COUNTRIES_API_KEY`. El archivo `.env` no se sube a GitHub.

Luego, entrar a la carpeta del backend y ejecutar los siguientes comandos:

```bash
cd country-explorer-backend
npm install
npm run start:dev
```

El backend guarda la lista de países en memoria durante 24 horas. Así, los filtros y los ordenamientos no gastan consultas de la API: cargar los 250 países cuesta 3 consultas al día.

El backend suele quedar disponible en:

```bash
http://localhost:3000
```

Endpoint principal:

```bash
GET /countries
```

### 3. Ejecutar el frontend

En otra terminal, entrar a la carpeta del frontend:

```bash
cd country-explorer-frontend
npm install
npm run dev
```

Luego abrir en el navegador la URL que entregue Vite, normalmente:

```bash
http://localhost:5173
```

## Parámetros disponibles en el backend

El endpoint `/countries` acepta los siguientes query params:

- `name`: filtra por nombre del país.
- `region`: filtra por región.
- `sort`: ordena los resultados.


## Tecnologías utilizadas

### Backend
- NestJS: se utilizó para construir una API propia.
- Axios: se utilizó para consumir la API REST Countries desde el backend.

### Frontend
- React: se utilizó para construir una interfaz dinámica basada en componentes.
- Vite: se utilizó como entorno de desarrollo del frontend por su rapidez y simplicidad.
- CSS / estilos inline: se utilizaron para personalizar la apariencia visual de la interfaz.

### API externa
- REST Countries API: fuente pública de datos de países utilizada por el backend.

## ¿Por qué se utilizaron estas tecnologías?

- NestJS fue elegido porque la prueba pedía explícitamente un backend propio en esta tecnología y porque facilita una estructura limpia con controladores y servicios.
- React fue elegido porque permite construir interfaces reactivas y manejar fácilmente estados como búsqueda, región y ordenamiento.
- Axios simplifica el consumo de APIs HTTP desde el backend.
- REST Countries fue utilizada porque era la API pública especificada en el enunciado.

## Funcionalidades implementadas

- Visualización de países en tarjetas.
- Mostrar bandera, nombre, capital, región y población.
- Búsqueda en tiempo real.
- Filtro por región.
- Ordenamiento por nombre A-Z y Z-A.
- Ordenamiento por población de mayor a menor y de menor a mayor.
- Backend intermedio con transformación de datos.
