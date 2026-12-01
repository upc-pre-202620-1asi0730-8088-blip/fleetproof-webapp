import test from 'node:test';
import assert from 'node:assert/strict';
import { planVehicleCsv, importVehiclePlan } from '../src/vehicle-information/infrastructure/vehicle-csv.js';
const header='plate,type,site,owner,risk\n';
test('valid rows are normalized and duplicates, invalid plates and risk values are reported by record',()=>{
 const plan=planVehicleCsv(header+'abc-123,Sedan,Lima,Demo,low\nABC-123,Sedan,Lima,Demo,low\nBAD,Sedan,Lima,Demo,low\nDEF-456,Sedan,Lima,Demo,critical');
 assert.equal(plan.rows.length,1);assert.equal(plan.rows[0].vehicle.plate,'ABC-123');assert.deepEqual(plan.rejected.map(r=>r.code),['duplicate','plate','risk']);
});
test('CSV accepts quoted commas and semicolons while checking file structure',()=>{
 assert.equal(planVehicleCsv('plate;type;site;owner\nABC-123;Sedan;Lima;Demo').rows.length,1);
 assert.equal(planVehicleCsv(header+'ABC-123,Sedan,Lima,"Demo, SAC",low').rows[0].vehicle.owner,'Demo, SAC');
 assert.throws(()=>planVehicleCsv('plate,owner\nABC-123,Demo'),/headers/);
 assert.throws(()=>planVehicleCsv(header),/emptyFile/);
});
test('existing vehicles are not overwritten and persistence failures are accounted for',async()=>{
 const plan=planVehicleCsv(header+'ABC-123,Sedan,Lima,Demo,low\nDEF-456,Sedan,Lima,Demo,low\nGHI-789,Sedan,Lima,Demo,low',['ABC-123']);let calls=0;
 const result=await importVehiclePlan(plan,async()=>{calls++;throw new Error('offline');});
 assert.equal(calls,1);assert.equal(result.accepted,0);assert.equal(result.rejected.length,3);assert.equal(result.total,3);
});
