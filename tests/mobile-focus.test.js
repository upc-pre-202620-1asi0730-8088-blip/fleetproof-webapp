import test from 'node:test';
import assert from 'node:assert/strict';
import { trapNavigationFocus } from '../src/shared/infrastructure/mobile-focus.js';
test('keyboard navigation wraps inside the mobile navigation in both directions',()=>{
 let focused='';let prevented=0;const first={getAttribute:()=>null,focus:()=>{focused='first';}},last={getAttribute:()=>null,focus:()=>{focused='last';}};
 const container={querySelectorAll:()=>[first,last],ownerDocument:{activeElement:last}};
 trapNavigationFocus({key:'Tab',shiftKey:false,preventDefault:()=>prevented++},container);assert.equal(focused,'first');
 container.ownerDocument.activeElement=first;
 trapNavigationFocus({key:'Tab',shiftKey:true,preventDefault:()=>prevented++},container);assert.equal(focused,'last');assert.equal(prevented,2);
});
