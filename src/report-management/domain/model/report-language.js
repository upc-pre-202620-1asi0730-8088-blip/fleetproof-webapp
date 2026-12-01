export function reportCopy(locale='en-US') {
  return locale.startsWith('es') ? { title:'REPORTE VEHICULAR', id:'Reporte', date:'Fecha', reviewed:'Fecha de revisión', sample:'Documento de muestra. No válido como constancia oficial.',footer:'FleetProof · Entorno académico de prueba', missing:'Datos de fuente no disponibles',missingSummary:'Este reporte no contiene datos de esta fuente.',original:'Contenido original de la fuente' }
    : { title:'VEHICLE REPORT',id:'Report',date:'Date',reviewed:'Reviewed at',sample:'Sample document. Not valid as an official certificate.',footer:'FleetProof · Academic test environment',missing:'Source data unavailable',missingSummary:'This report contains no data from this source.',original:'Original source content' };
}
const translations = new Map([
 ['Consulta Vehicular','Vehicle registration'], ['SBS Accidentes','SBS accidents'],
 ['Vehiculo registrado','Vehicle registered'],['Vehículo registrado','Vehicle registered'],['SOAT vigente','SOAT insurance valid'],['Sin accidentes registrados','No accidents recorded'],
 ['La poliza figura vigente a la fecha del reporte.','The policy is valid on the report date.'],['No se muestran incidencias para esta placa.','No incidents are shown for this plate.'],
 ['No se encontraron eventos en el historial de esta placa.','No events were found in this plate history.'],['Ficha vehicular','Vehicle record'],['Certificado SOAT','SOAT certificate'],['Historial SBS','SBS history'],
 ['Póliza 2026-0142. Vigencia hasta 31/12/2026.','Policy 2026-0142. Valid until 31/12/2026.']
]);
const plateSummary = /^Placa ([A-Z0-9-]+)\.(?: Marca (.+), modelo (.+), año (\d{4})\.)?\s*$/;
function translatePlateSummary(value) {
  if (typeof value !== 'string') return value;
  const match = value.match(plateSummary);
  if (!match) return value;
  const [, plate, make, model, year] = match;
  return make ? `Plate ${plate}. Make ${make}, model ${model}, year ${year}.` : `Plate ${plate}.`;
}
export function localizeFinding(finding,locale='en-US') {
  if(locale.startsWith('es') || finding.simulated !== true) return {...finding};
  const text=value=>translations.get(value) || translatePlateSummary(value);
  return {...finding,source:text(finding.source),result:text(finding.result),summary:text(finding.summary),evidence:text(finding.evidence)};
}
