# FleetProof Web Application

Aplicaciones Web · 1ASI0730 · NRC 8088 · BLIP.

Aplicacion Vue / Vite, PrimeVue, Pinia e i18n con seis bounded contexts integrados. La versión AV2 usa la API real en C# y PostgreSQL del repositorio `fleetproof-platform`. La API simulada de TB1 se conserva en `fleetproof-mock-platform`.

## Ejecución

`npm ci`, `npm run dev`, `npm run build`.

## Ramas

- `main`: base estable.
- `develop`: integración mediante PR.

Las funcionalidades se preparan en ramas `feature/sprint4/<descripcion>`. `develop` integra los módulos del equipo, las rutas y los componentes compartidos.

Las versiones se integran en `main` mediante ramas `release/*` (Gitflow). Netlify debe publicar `main`, con `npm run build` y directorio `dist`. Configurar `VITE_FLEETPROOF_API_URL=https://fleetproof-platform.onrender.com/api/v1`, `VITE_AUTH_MODE=real` como variables de compilación. PrimeVue 4.5.5 y PrimeIcons 7 usan licencia MIT y no requieren clave de PrimeUI. En local, copiar `.env.example` a `.env.local` y completar los valores allí. Ver `docs/deployment.md`. Pagos, fuentes y notificaciones siguen siendo simulados; las cuentas y los recursos de la aplicación se persisten en PostgreSQL.

## Ejecución con el backend local

Este repositorio es el frontend de FleetProof. `fleetproof-platform` contiene el backend; `fleetproof-website`, la landing.

```sh
npm ci
VITE_AUTH_MODE=real VITE_FLEETPROOF_API_URL=http://127.0.0.1:5080/api/v1 npm run dev -- --port 5173 --strictPort
```

La API debe estar ejecutándose localmente. Se retiró la pantalla de catálogo NHTSA vPIC y su integración estadounidense. El registro de vehículos sigue siendo interno: no consulta placas en fuentes oficiales peruanas. El ACL entre Flotas y Suscripciones se conserva.
