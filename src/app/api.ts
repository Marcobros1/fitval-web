import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { GymClass, NewGymClass, User } from "./types";
import type { RootState } from "./store";

export const api = createApi({
  reducerPath: "api", // dónde se guarda la caché en el store
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL, // la API de NestJS: http://localhost:3000/api/v1 en local
    // Se ejecuta antes de cada petición: si hay sesión, va el token en la cabecera
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Class"],
  endpoints: (builder) => ({
    // GET /classes o GET /classes?activity=yoga (la API filtra con ?activity=, no con :contains)
    // <lo que devuelve, lo que recibe>: devuelve un array de clases, recibe el texto a buscar
    getClasses: builder.query<GymClass[], string>({
      query: (activity) =>
        activity ? `/classes?activity=${encodeURIComponent(activity)}` : "/classes",
      providesTags: ["Class"],
    }),

    // GET /classes/2: devuelve UNA GymClass y recibe el id como texto (así llega de useParams)
    getClass: builder.query<GymClass, string>({
      query: (id) => `/classes/${id}`,
      providesTags: ["Class"],
    }),

    // POST /classes (solo staff)
    createClass: builder.mutation<GymClass, NewGymClass>({
      query: (newClass) => ({ url: "/classes", method: "POST", body: newClass }),
      invalidatesTags: ["Class"], // el horario está viejo: RTK Query lo vuelve a pedir
    }),

    // DELETE /classes/:id (solo staff). Devuelve la clase borrada
    deleteClass: builder.mutation<GymClass, number>({
      query: (id) => ({ url: `/classes/${id}`, method: "DELETE" }),
      invalidatesTags: ["Class"],
    }),

    // POST /auth/register. El rol lo decide la API (member): no se envía
    register: builder.mutation<User, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
    }),

    // ¿Quién soy? GET /auth/me: la API lee el token de la cabecera Authorization.
    // Recibe el token solo para que la caché sea distinta por sesión
    getMe: builder.query<User, string>({
      query: () => "/auth/me",
    }),
  }),
});

export const {
  useGetClassesQuery,
  useGetClassQuery,
  useGetMeQuery,
  useLazyGetMeQuery,
  useRegisterMutation,
  useCreateClassMutation,
  useDeleteClassMutation,
} = api;
