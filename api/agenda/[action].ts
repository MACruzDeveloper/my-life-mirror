import { createRouter } from "#shared/infrastructure/http/router.js";
import events from "#shared/infrastructure/http/handlers/agenda/events.js";
import favorites from "#shared/infrastructure/http/handlers/agenda/favorites.js";
import finances from "#shared/infrastructure/http/handlers/agenda/finances.js";
import learning from "#shared/infrastructure/http/handlers/agenda/learning.js";
import sport from "#shared/infrastructure/http/handlers/agenda/sport.js";
import adventure from "#shared/infrastructure/http/handlers/agenda/adventure.js";
import hobbies from "#shared/infrastructure/http/handlers/agenda/hobbies.js";
import relationship from "#shared/infrastructure/http/handlers/agenda/relationship.js";
import family from "#shared/infrastructure/http/handlers/agenda/family.js";
import volunteering from "#shared/infrastructure/http/handlers/agenda/volunteering.js";
import footprint from "#shared/infrastructure/http/handlers/agenda/footprint.js";
import health from "#shared/infrastructure/http/handlers/agenda/health.js";
import sleep from "#shared/infrastructure/http/handlers/agenda/sleep.js";
import counters from "#shared/infrastructure/http/handlers/agenda/counters.js";
import work from "#shared/infrastructure/http/handlers/agenda/work.js";
import dates from "#shared/infrastructure/http/handlers/agenda/dates.js";
import milestones from "#shared/infrastructure/http/handlers/agenda/milestones.js";
import trips from "#shared/infrastructure/http/handlers/agenda/trips.js";
import notifications from "#shared/infrastructure/http/handlers/agenda/notifications.js";

/**
 * Función serverless de `/api/agenda/events` (RF-48), `/api/agenda/trips`, `/api/agenda/milestones` `/api/agenda/favorites` (RF-49, los viajes, los hitos y los favoritos: son recuerdos de la persona, como sus eventos) y `/api/agenda/finances`, `/api/agenda/learning` `/api/agenda/sport` `/api/agenda/adventure`, `/api/agenda/hobbies`, `/api/agenda/relationship` (RF-49, Tu dinero de Finanzas, los retos de Formación, el punto de partida de Deporte, el "Quiero probarlo" de Aventura, las aficiones de Vida social, la situación de Pareja `/api/agenda/family`, hijos y mascotas de Familia, `/api/agenda/dates`, sus fechas importantes, `/api/agenda/volunteering`, las causas de Voluntariado, `/api/agenda/footprint`, su huella, `/api/agenda/health`, `/api/agenda/sleep` y `/api/agenda/counters`, los hábitos, el ritual para dormir y los «Días sin» de Salud, y `/api/agenda/work`, la situación, el futuro y el trabajo soñado de Trabajo, y `/api/agenda/notifications`, los avisos de la campana: no son agenda, pero no caben más funciones). Es la duodécima: el plan
 * Hobby no admite más, así que cualquier acción nueva de la agenda va aquí, y
 * una capacidad nueva tendría que compartir función con otra (ver createRouter).
 */
export default createRouter("/api/agenda/", { events, trips, milestones, favorites, finances, learning, sport, adventure, hobbies, relationship, family, dates, volunteering, footprint, health, sleep, counters, work, notifications });
