# Anti-Corruption Layer en FleetProof

## Frontera de contextos en Vue

Fleet Management no debe interpretar los campos internos de Subscription Management, ni depender de su store directamente. La consulta pública `queryFleetCoverage` expone el lenguaje de Suscripciones: `covered`, `not_covered` o `unavailable`. `SubscriptionEntitlementsAdapter` lo traduce al permiso propio `canManageFleet()`.

La composición está en `fleet-management/infrastructure/fleet-entitlements.js`; el store de Flotas consume solo ese permiso. Los cambios en pagos, frecuencia o entidades de Suscripciones se resuelven dentro del proveedor y de su consulta pública, conservando el contrato de Flotas. El adaptador vuelve a consultar el estado en cada acción y no concede acceso ante una respuesta desconocida.

## Frontera con la API

Los API clients y assemblers de cada contexto separan DTO HTTP de las entidades de Vue. El código de presentación y aplicación debe recibir sus modelos internos y no acoplarse a respuestas externas o a campos de infraestructura. No hace falta otra API ni otro servidor para implementar esta separación.

## Autorización en el servidor

Este permiso de Vue mejora la experiencia; no es un control de seguridad confiable frente a un cliente manipulado. El servidor conserva su ACL propio: `SubscriptionAccessQuery` pertenece a Suscripciones y `SubscriptionEntitlementsAdapter` traduce su cobertura para `IFleetEntitlements` de Flotas. La API vuelve a verificar cuenta y plan y rechaza las escrituras no permitidas.

## Verificación local

`npm test` comprueba traducción estricta, denegación de respuestas desconocidas y cambio de permiso después de cancelar cobertura. Las pruebas unitarias C# y el smoke con PostgreSQL verifican la frontera del servidor. Los cambios se mantienen locales hasta su integración y publicación autorizadas.
