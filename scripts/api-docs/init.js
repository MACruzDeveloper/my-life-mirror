// Swagger UI de la documentación de la API (solo en local, `npm run dev:local`, /api-docs/).
// Ver docs/plans/openapi-swagger.md, fase 5.
window.ui = window.SwaggerUIBundle({
  url: "./openapi.json",
  dom_id: "#swagger-ui",
  deepLinking: true,
  // Por defecto llama a validator.swagger.io: ninguna petición fuera de localhost.
  validatorUrl: null,
  displayRequestDuration: true,
  defaultModelsExpandDepth: 0,
  presets: [window.SwaggerUIBundle.presets.apis],
  // Sin la barra superior para cargar otra URL.
  layout: "BaseLayout",
});
