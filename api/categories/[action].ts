import { createRouter } from "#shared/infrastructure/http/router.js";
import activate from "#shared/infrastructure/http/handlers/categories/activate.js";
import deactivate from "#shared/infrastructure/http/handlers/categories/deactivate.js";
import decisions from "#shared/infrastructure/http/handlers/categories/decisions.js";
import diary from "#shared/infrastructure/http/handlers/categories/diary.js";
import difficulties from "#shared/infrastructure/http/handlers/categories/difficulties.js";
import experience from "#shared/infrastructure/http/handlers/categories/experience.js";
import landing from "#shared/infrastructure/http/handlers/categories/landing.js";
import shared from "#shared/infrastructure/http/handlers/categories/shared.js";
import translations from "#shared/infrastructure/http/handlers/categories/translations.js";
import videos from "#shared/infrastructure/http/handlers/categories/videos.js";

/**
 * Función serverless de `/api/categories/activate|deactivate|experience|difficulties|diary|decisions|landing|shared|translations|videos`
 * (`/api/categories` a secas sigue siendo `index.ts`). Ver createRouter sobre
 * el límite de 12 funciones.
 */
export default createRouter("/api/categories/", { activate, deactivate, experience, difficulties, diary, decisions, landing, shared, translations, videos });
