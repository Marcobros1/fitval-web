// Cómo llegan los datos de la API de NestJS

export type Plan = {
  id: number; // la API (PostgreSQL) devuelve los id como números
  name: string;
  monthlyPrice: number;
};

export type GymClass = {
  id: number;
  activity: string;
  room: string;
  startsAt: string; // fecha en texto ISO: "2026-11-02T09:00:00.000Z"
  spots: number;
  trainerName: string; // lo pone la API con el JOIN al monitor
};

// Lo que se envía para crear una clase (sin id ni trainerName: los pone la API)
export type NewGymClass = {
  activity: string;
  room: string;
  startsAt: string;
  spots: number;
  trainerId: number;
};

export type User = {
  id: number;
  email: string;
  role: "member" | "staff";
};
