# Monitoreo y alertas

## Uso

Registrar una placa no activa el monitoreo. Contratar una suscripción pagada y vigente habilita una cantidad de vehículos: uno en particular y la cantidad cotizada en empresa, desde cinco. Las altas y reactivaciones se validan también en el servidor.

La vista de monitoreo inicia las revisiones; no es un proceso autónomo en segundo plano. Una revisión compara riesgo, sede, responsable y tipo con la instantánea guardada. Si detecta cambios, registra una alerta y después confirma la nueva revisión. El historial permite distinguir revisiones sin cambios de revisiones con cambios.

## Comprobación manual

1. Sin plan, intentar activar: la aplicación debe solicitar la suscripción.
2. Con plan particular, activar una placa y comprobar que la segunda se bloquea por capacidad.
3. Pausar y reanudar la placa cubierta; la reanudación vuelve a comprobar el plan.
4. Editar un dato del vehículo y solicitar una revisión desde la vista. Revisar la alerta y el historial.
5. Cancelar la suscripción y comprobar que no se aceptan nuevas revisiones.
6. Abrir otra cuenta: no debe ver vehículos, alertas ni historial ajenos.

Las pruebas del backend en scripts/paid-coverage-smoke.mjs y scripts/smoke.mjs verifican estas restricciones con cuentas temporales locales.
