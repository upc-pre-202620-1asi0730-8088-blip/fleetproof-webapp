import { localizeFinding, reportCopy } from './report-language.js';
export const reportSources = ['Consulta Vehicular', 'SOAT', 'SBS Accidentes'];

export function demoFindings(plate, date = new Date().toISOString().slice(0, 10)) {
  return [
    {source: reportSources[0], dateChecked: date, result: 'Vehículo registrado', summary: `Placa ${plate}. Marca Toyota, modelo Hiace, año 2022. `, evidence: 'Ficha vehicular', simulated: true},
    {source: reportSources[1], dateChecked: date, result: 'SOAT vigente', summary: 'Póliza 2026-0142. Vigencia hasta 31/12/2026.', evidence: 'Certificado SOAT', simulated: true},
    {source: reportSources[2], dateChecked: date, result: 'Sin accidentes registrados', summary: 'No se encontraron eventos en el historial de esta placa.', evidence: 'Historial SBS', simulated: true}
  ];
}

export function findingsForReport(report, locale='es-419') {
  const copy=reportCopy(locale);
  return reportSources.map(source => {
    const finding=report.findings.find(item=>item.source===source);
    if (finding) return localizeFinding(finding, locale);
    // Localize only the source name; a missing source is neither simulated nor real data.
    const { source: name } = localizeFinding({ source, simulated: true }, locale);
    return { source: name, dateChecked: '', result: copy.missing, summary: copy.missingSummary, simulated: false, missing: true };
  });
}
