<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {SimulationQrApi} from '../../../shared/infrastructure/simulation-qr-api.js';
import { ReportingApi } from '../../infrastructure/reporting-api.js';
const route=useRoute(), router=useRouter(), {t}=useI18n(), api=new ReportingApi();
const plate=ref(''), report=ref(null), stage=ref('plate'), progress=ref(0), qr=ref(''), busy=ref(false), error=ref('');
let timer, disposed=false;
const stages=['plate','payment','processing','result'];
const normalize=value=>{const p=value.toUpperCase().replace(/[\s-]/g,'');return p.length===6?p.slice(0,3)+'-'+p.slice(3):p;};
async function showPayment(){
 stage.value='payment';
 qr.value='';
 qr.value=await new SimulationQrApi().generate('consultation');
}
async function retryQr(){
 if(busy.value)return;busy.value=true;error.value='';
 try{await showPayment();}catch{error.value=t('common.error');}finally{busy.value=false;}
}
async function start(){
 if(busy.value)return;error.value='';plate.value=normalize(plate.value);
 if(!/^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(plate.value)){error.value=t('errors.plate');return;}
 busy.value=true;
 try{report.value=(await api.createConsultation(plate.value)).data;await router.replace({query:{id:report.value.id}});await showPayment();}
 catch{error.value=t('common.error');}finally{busy.value=false;}
}
async function poll(){
 clearTimeout(timer);
 try{
  const data=(await api.processing(report.value.id)).data;if(disposed)return;
  report.value=data.report;progress.value=data.progress;
  if(report.value.status==='published'){await router.replace('/app/reports/'+report.value.id);return;}
  timer=setTimeout(poll,600);
 }catch{if(!disposed)error.value=t('common.error');}
}
async function confirm(){
 if(busy.value)return;busy.value=true;error.value='';
 try{report.value=(await api.confirmPayment(report.value.id)).data;stage.value='processing';await poll();}
 catch{error.value=t('common.error');}finally{busy.value=false;}
}
async function resume(){
 error.value='';
 try{
  const items=(await api.getReports()).data;report.value=items.find(item=>item.id===route.query.id);
  if(!report.value)throw Error('Not found');plate.value=report.value.plate;
  if(report.value.status==='published')await router.replace('/app/reports/'+report.value.id);
  else if(report.value.paymentStatus==='completed'){stage.value='processing';await poll();}
  else await showPayment();
 }catch{error.value=t('common.error');}
}
onMounted(()=>{if(route.query.id)void resume();});onUnmounted(()=>{disposed=true;clearTimeout(timer);});
</script>
<template>
 <div class="page-heading"><div><h1>{{t('consultation.title')}}</h1><p>{{t('consultation.intro')}}</p></div><router-link to="/app/reports">{{t('dashboard.reportHistory')}}</router-link></div>
 <section class="data-panel consultation-panel">
  <ol class="consultation-steps" aria-label="Consulta"><li v-for="(step,index) in stages" :key="step" :aria-current="stage===step?'step':undefined" :class="{current:stage===step}"><span>{{index+1}}</span>{{t('consultation.'+step)}}</li></ol>
  <pv-message v-if="error" severity="error">{{error}}</pv-message>
  <form v-if="stage==='plate'" class="consultation-form" @submit.prevent="start"><label for="consultation-plate">{{t('vehicle.plate')}}</label><pv-input-text id="consultation-plate" v-model="plate" placeholder="ABC123" maxlength="7" required autocomplete="off"/><pv-button type="submit" icon="pi pi-qrcode" :label="t('consultation.continue')" :loading="busy"/></form>
  <section v-else-if="stage==='payment'" class="consultation-payment"><h2>{{report.plate}}</h2><p>{{t('consultation.waiting')}}</p><img v-if="qr" :src="qr" :alt="t('consultation.qr')" width="240" height="240"/><p class="secondary">{{t('consultation.notice')}}</p><pv-button v-if="error && !qr" :label="t('consultation.retry')" :loading="busy" @click="retryQr"/><pv-button :label="t('consultation.confirm')" icon="pi pi-check" :loading="busy" :disabled="!qr" @click="confirm"/></section>
  <section v-else-if="stage==='processing'" class="consultation-payment" role="status" aria-live="polite"><h2>{{report.plate}}</h2><p>{{t('consultation.working')}}</p><progress :value="progress" max="100" :aria-label="t('consultation.processing')"></progress><strong>{{progress}}%</strong><p class="secondary">{{t('consultation.processingNotice')}}</p><pv-button v-if="error" :label="t('consultation.retry')" @click="error='';poll()"/></section>
 </section>
</template>
<style scoped>
.consultation-panel{max-width:940px;margin:0 auto;padding:2rem}.consultation-steps{display:flex;justify-content:space-between;gap:1rem;list-style:none;padding:0 0 1.5rem;border-bottom:1px solid #dbe4ee}.consultation-steps li{display:flex;flex-direction:column;align-items:center;gap:.6rem;color:#65758b;font-size:.9rem;text-align:center}.consultation-steps span{border-radius:50%;background:#edf2f7;width:2rem;height:2rem;display:grid;place-items:center}.consultation-steps .current{color:#008394;font-weight:700}.current span{background:#008394;color:white}.consultation-form{display:grid;gap:1rem;max-width:500px;margin:2rem auto}.consultation-payment{display:flex;flex-direction:column;align-items:center;gap:1rem;padding:1rem;text-align:center}.consultation-payment progress{width:100%;height:1.5rem;accent-color:#008394}@media(max-width:600px){.consultation-panel{padding:1rem}.consultation-steps{gap:.3rem}.consultation-steps li{font-size:.75rem}}
</style>
