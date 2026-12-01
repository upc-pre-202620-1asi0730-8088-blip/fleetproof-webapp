import test from 'node:test';
import assert from 'node:assert/strict';
import { readChecks } from '../src/vehicle-monitoring/domain/model/check-history.js';
test('history translates only public fields, orders by newest check and preserves an empty history',()=>{
 assert.deepEqual(readChecks([]),[]);
 const rows=readChecks([{id:'a',checkedAt:'2026-11-30T10:00:00Z',result:'no_changes',accountId:'private'}, {id:'b',checkedAt:'2026-11-30T11:00:00Z',result:'change_detected'}]);
 assert.deepEqual(rows.map(r=>r.id),['b','a']);assert.equal('accountId' in rows[1],false);
});
test('invalid dates and unsupported results are rejected rather than displayed as successful checks',()=>{
 assert.throws(()=>readChecks([{id:'a',checkedAt:'invalid',result:'no_changes'}]));
 assert.throws(()=>readChecks([{id:'a',checkedAt:'2026-11-30',result:'verified'}]));
});
