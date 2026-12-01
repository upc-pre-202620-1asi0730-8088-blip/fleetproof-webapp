import test from 'node:test';
import assert from 'node:assert/strict';
import { findingsForReport } from '../src/report-management/domain/model/demo-sources.js';
import { localizeFinding } from '../src/report-management/domain/model/report-language.js';
import { createReportPdf } from '../src/report-management/infrastructure/report-pdf.js';
const report={id:'local-report',plate:'TB2-301',requestedAt:'2026-11-30T12:00:00Z',findings:[{source:'Consulta Vehicular',result:'Vehiculo registrado',summary:'Placa TB2-301.',dateChecked:'2026-11-30',simulated:true}]};
test('known synthetic report values translate without mutating source data',()=>{
 const finding=findingsForReport(report,'en-US')[0];assert.equal(finding.result,'Vehicle registered');assert.equal(finding.summary,'Plate TB2-301.');assert.equal(report.findings[0].result,'Vehiculo registrado');
});
test('missing source data never becomes a fabricated valid insurance or clean history',()=>{
 const findings=findingsForReport({...report,findings:[]},'en-US');assert.ok(findings.every(f=>f.result==='Source data unavailable'));
});
test('external source text is preserved verbatim rather than silently translated',()=>{
 const data={result:'Vehiculo registrado',simulated:false};assert.deepEqual(localizeFinding(data,'en-US'),data);
});
test('PDF uses the chosen language and includes the demonstration notice',async()=>{
 const en=await createReportPdf(report,'en-US');const es=await createReportPdf(report,'es-419');
 assert.match(en.output(),/VEHICLE REPORT/);assert.match(en.output(),/Vehicle registered/);assert.match(en.output(),/Sample document/);assert.doesNotMatch(en.output(),/Vehiculo registrado/);
 assert.match(es.output(),/REPORTE VEHICULAR/);assert.match(es.output(),/Vehiculo registrado/);
});
