# Respuestas

## Parte 0

**Pregunta 1:** ¿qué ves al abrir `https://fitval-tunombre.netlify.app/lo-que-sea` y recargar? Borra mentalmente el `_redirects`: ¿qué verías y por qué?

Respuesta: Al abrir `https://fitval-web-marcodemiguel.netlify.app/lo-que-sea` y recargar, veo la aplicación con normalidad: el título "Hola, FitVal", y la URL no cambia aunque `/lo-que-sea` no existe como fichero. Gracias al `_redirects`, Netlify manda cualquier ruta a `index.html` con código 200 y deja que React Router decida qué pintar. Sin el `_redirects`, Netlify buscaría el fichero `/lo-que-sea` en su servidor, no lo encontraría y me devolvería su propio 404 antes de cargar React. Por eso también hace falta para recargar en `/classes`: esa ruta solo existe en el navegador, no en el servidor.

## Parte 1

**Pregunta 2:** ¿qué pasaría si no devolvieras la limpieza en `Loading` y el usuario cambiara de página antes de los 5 segundos?

Respuesta: Si no devolviera la limpieza, el temporizador seguiría activo y, a los 5 segundos, llamaría a `setSlow` en un componente que ya no está en pantalla. React ya no avisa de eso (desde la versión 18), así que no vería ningún fallo, pero el temporizador se quedaría en memoria para nada y, si el usuario fuera y volviera muchas veces, se irían acumulando. Por eso devuelvo `clearTimeout`: lo cancela en cuanto el componente se desmonta.

## Parte 2

**Pregunta 3:** ¿qué pasa con el texto del buscador al recargar y al ir atrás? ¿Pasaría lo mismo si `activity` fuera un `useState`?

Respuesta: Al buscar `yoga` y recargar, el buscador sigue con el texto y el horario me muestra sus 2 clases, porque el texto está en la URL (`?activity=yoga`) y la página lo lee al cargar. Al pulsar "Atrás", el navegador vuelve a la URL anterior (en mi prueba, `?activity=spin`) y el campo muestra `spin`: cada cambio del buscador queda en el historial. Con un `useState` no pasaría nada de eso: al recargar el campo saldría vacío y "Atrás" no cambiaría la búsqueda, porque el estado vive solo en memoria y no en la dirección.

**Pregunta 4:** ¿cuántas peticiones salen la segunda vez? ¿Por qué?

Respuesta: Ninguna. La primera vez, al escribir `spin` letra a letra, conté 4 peticiones en la pestaña Red (`activity:contains=s`, `sp`, `spi` y `spin`), una por cada cambio. Al borrar y volver a escribir `spin`, no salió ninguna: RTK Query ya tenía esas consultas en su caché y las sirvió desde memoria. Solo vuelve a pedir los datos si la consulta no está guardada o si se invalida con `invalidatesTags` (por ejemplo, al crear una clase).

## Parte 3

**Pregunta 5:** ¿sigues dentro después de recargar? ¿Qué hay guardado en `localStorage`? ¿Por qué ese token no le serviría a una API de verdad?

Respuesta: Sí, sigo dentro. Al recargar, la app lee el token de `localStorage` y pide `/users/2` para saber quién soy. En `localStorage` solo veo la clave `token`, con el valor `token-fake-2`: no hay ningún dato del usuario, solo el texto del que se saca el id. Ese token no le serviría a una API de verdad porque es un texto inventado y no está firmado. Una API real (con JWT) comprueba la firma con su clave secreta, y `token-fake-2` no la tiene, así que respondería `401`. Además, al estar en `localStorage`, cualquier script que se ejecute en la página podría leerlo.

## Parte 4

**Pregunta 6:** ¿se ha borrado el Crossfit? Entonces, `ProtectedRoute` ¿basta para que un socio no pueda borrar clases? ¿Quién tiene que protegerlas de verdad?

Respuesta: Sí, el Crossfit se borró. Lancé `DELETE /classes/7` sin ningún token y json-server respondió `200`: las clases pasaron de 7 a 6. `ProtectedRoute` no basta, porque solo decide qué página se pinta en el navegador. Cualquiera puede llamar a la API directamente con `curl` o con Postman, sin pasar por la web. La protección de verdad tiene que estar en la API: debe comprobar el token y el rol de staff en cada petición que crea o borra. Eso lo hará mi API de NestJS en la Parte 5.

**Pregunta 7:** ¿quién hace que la tabla (y el horario de `/classes`) muestre la clase nueva? Explícalo con las palabras `providesTags` e `invalidatesTags`.

Respuesta: RTK Query. Las consultas de lectura (`getClasses` y `getClass`) declaran `providesTags: ["Class"]`, es decir, "mis datos pertenecen a la etiqueta Class". Las mutaciones de escritura (`createClass` y `deleteClass`) declaran `invalidatesTags: ["Class"]`, es decir, "al terminar, los datos de la etiqueta Class están viejos". Cuando creo una clase, RTK Query marca esas consultas como desactualizadas y las vuelve a pedir, y por eso la tabla y el horario se actualizan sin recargar. Lo comprobé en el ejercicio 4.2: al quitar `invalidatesTags` de `createClass`, la clase nueva no aparecía en la tabla hasta que recargaba.

## Parte 5

**Pregunta 8:** en tu `main.ts` de la API, comenta la línea de `enableCors`, recarga la web y mira la consola y la pestaña Red. Copia la línea importante del error. ¿La API ha recibido la petición y ha respondido? ¿Quién la bloquea? ¿Por qué con Postman sí funciona?

Respuesta: En mi API `enableCors` está en `app.config.ts` (lo llama `main.ts`). Al comentarlo, la consola me mostró:

```text
Access to fetch at 'http://localhost:3000/api/v1/plans' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

La API sí recibió la petición y respondió `200` con los planes: lo comprobé llamándola directamente, y la respuesta llegaba, pero sin la cabecera `Access-Control-Allow-Origin`. Quien la bloquea es el navegador: como la web (`localhost:5173`) y la API (`localhost:3000`) son orígenes distintos, el navegador solo deja que mi JavaScript lea la respuesta si la API dice expresamente que ese origen puede. Sin esa cabecera, el `fetch` falla con `Failed to fetch` aunque el servidor haya contestado. Con Postman funciona porque no es un navegador: no aplica la política de mismo origen ni comprueba CORS, así que lee la respuesta tal cual. Al terminar descomenté la línea y la cabecera volvió a salir.

**Pregunta 9:** con el login nuevo, copia tu token de `localStorage` en jwt.io. ¿Qué datos lleva dentro? ¿Lleva tu rol? ¿Para qué hace falta entonces `GET /auth/me`?

Respuesta: Mi token tiene tres partes. La cabecera dice `{"alg":"HS256","typ":"JWT"}` y el contenido (payload) es `{"sub":2,"iat":...,"exp":...}`: el id de mi usuario (`sub`), cuándo se creó (`iat`) y cuándo caduca (`exp`), una hora después. No lleva mi rol, ni mi correo, ni ningún otro dato. Por eso hace falta `GET /auth/me`: la web necesita saber quién soy y si soy staff para enseñar el enlace "Panel" y dejarme entrar en `/staff`, y eso solo lo sabe la API, que lo lee de la base de datos en ese momento. Así, si me cambian el rol, el cambio se nota enseguida y no hace falta esperar a que caduque el token. Además, el contenido de un JWT se puede leer sin la clave (en jwt.io se ve entero): por eso es mejor que no lleve datos que no hacen falta.

## Diario de errores

| Qué vi (síntoma y código) | Causa | Cómo lo arreglé (fichero) | Qué le pregunté a la IA |
|---|---|---|---|
| Al abrir la web con mi API, todas las peticiones daban `404` | Mi API lleva versión en la ruta: responde en `/api/v1/plans` y `/api/plans` no existe | `VITE_API_URL=http://localhost:3000/api/v1` en `.env` y `.env.example` | "¿Por qué mi API da 404 en /api/plans si el controlador es @Controller('plans')?". Bien a la primera: me señaló `enableVersioning` |
| Buscar `yoga` mostraba las 7 clases, sin filtrar (`200`) | Mi API filtra con `?activity=`, no con `?activity:contains=` de json-server | `getClasses` en `src/app/api.ts` | "La web pide `?activity:contains=yoga` y la API devuelve todo. ¿Por qué?". Bien a la primera |
| Al entrar salía "Error 404" | Mi API no tiene `GET /users`: el login es `POST /auth/login` y devuelve `{ accessToken }` | `login` en `src/features/auth/authService.ts` | "¿Cómo cambio un login simulado con json-server por un POST /auth/login con JWT?". Bien, aunque tuve que añadir yo el mensaje del `401` |
| Tras entrar no salía mi usuario en la cabecera (`404` en `/users/...`) | Quién soy lo da `GET /auth/me` con la cabecera `Authorization`, no `/users/:id` | `getMe` en `src/app/api.ts` (el token ya lo mandaba `prepareHeaders`) | Sin IA: venía en la pista de la entrega |
| Crear cuenta daba `404` en `POST /users` y después `400`: `property role should not exist` | La ruta es `POST /auth/register` y el rol lo decide la API, así que el DTO rechaza `role` | `register` en `src/app/api.ts`: nueva ruta y sin enviar `role` | "Mi RegisterDto rechaza role. ¿Quién debe decidir el rol?". Bien: el rol nunca lo debe elegir el cliente |
| Al registrar un correo repetido, la página se quedaba en blanco: "Objects are not valid as a React child" | Mi filtro de excepciones envuelve el mensaje: `{ message: { message: "...", error, statusCode } }`, y `getErrorMessage` devolvía ese objeto | `getErrorMessage` en `src/app/apiError.ts` lee también el mensaje anidado, con un test nuevo | "Mi API responde { message: { message: '...' } } y React se rompe. ¿Lo arreglo en la API o en la web?". Me propuso cambiar el filtro de la API; preferí no tocar la API y adaptar la web |
| Crear una clase daba `400`: `property trainerName should not exist` | El nombre del monitor lo pone la API con un JOIN; el DTO solo acepta `trainerId` | `CreateClassForm.tsx` deja de enviar `trainerName`; tipo `NewGymClass` en `types.ts` | Sin IA: el mensaje del `400` ya lo decía |
| Nada fallaba, pero `types.ts` decía que los `id` eran texto | PostgreSQL devuelve los `id` como números (`"id":4`) | `types.ts` y `deleteClass` en `api.ts` con `id: number`. TypeScript me avisó del test de `PlanCard`, que también corregí | Sin IA |
| Borrar el primer Spinning: `409` | No es un error: tiene reservas y mi API no deja borrarla | Nada que arreglar: compruebo que se ve "No se puede borrar la clase 1: tiene reservas activas" | Sin IA |
