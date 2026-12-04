import test from 'node:test';
import assert from 'node:assert/strict';
import {quotePlan} from '../src/subscription-management/domain/model/plan-catalog.js';
test('business discount requires five registered vehicles and prices every covered vehicle',()=>{
 assert.equal(quotePlan('business','weekly',4).eligible,false);
 assert.deepEqual(quotePlan('business','weekly',5),{unitPrice:7.65,quantity:5,total:38.25,originalUnitPrice:9,discountPercent:15,eligible:true});
 assert.equal(quotePlan('business','monthly',5).total,106.25);
 assert.equal(quotePlan('business','annual',5).total,807.5);
 assert.equal(quotePlan('business','weekly',6).total,45.9);
 assert.equal(quotePlan('personal','weekly',0).total,9);
});
