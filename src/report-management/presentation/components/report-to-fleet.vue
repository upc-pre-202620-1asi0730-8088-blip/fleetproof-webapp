<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { ReportingApi } from '../../infrastructure/reporting-api.js';
import { useVehicleStore } from '../../../vehicle-information/application/vehicle.store.js';
import { useMonitoringStore } from '../../../vehicle-monitoring/application/monitoring.store.js';
import { useSubscriptionStore } from '../../../subscription-management/application/subscription.store.js';
import { planCatalog, quotePlan } from '../../../subscription-management/domain/model/plan-catalog.js';
import DemoPaymentDialog from '../../../shared/presentation/components/demo-payment-dialog.vue';
const props=defineProps({reportId:String,plate:String});const {t}=useI18n();
const api=new ReportingApi(), vehicles=useVehicleStore(), monitoring=useMonitoringStore(), subscriptions=useSubscriptionStore();
const visible=ref(false),paymentVisible=ref(false),busy=ref(false),error=ref(''),saved=ref(false),type=ref(''),site=ref(''),owner=ref(''),plan=ref('monthly'),audience=ref('personal');
const canMonitor=computed(()=>subscriptions.isActive('fleet'));
const quote=computed(()=>quotePlan(audience.value,plan.value,vehicles.vehicles.length));
const serverAmount=ref(null);
const amount=computed(()=>serverAmount.value ?? quote.value.total);
onMounted(async()=>{
 await Promise.all([vehicles.fetchVehicles(),monitoring.fetchMonitoring()]);
 if(vehicles.error||monitoring.error)return;
 const compact=props.plate.replace(/-/g,'');
 const vehicle=vehicles.vehicles.find(item=>item.plate.replace(/-/g,'')===compact);
 saved.value=!!vehicle&&monitoring.monitorings.some(item=>item.vehicleId===vehicle.id&&item.status==='active');
});
async function open(){serverAmount.value=null;visible.value=true;error.value='';await subscriptions.fetchSubscriptions();if(subscriptions.error)error.value=t(subscriptions.error);}
async function saveAndMonitor(){
 const response=await api.addVehicle(props.reportId,{type:type.value,site:site.value,owner:owner.value});
 const vehicleId=response.data.vehicleId;
 await vehicles.fetchVehicles();if(vehicles.error)throw Error('Refresh failed');
 await monitoring.fetchMonitoring();if(monitoring.error)throw Error('Monitoring unavailable');
 if(!monitoring.monitorings.some(item=>item.vehicleId===vehicleId&&item.status==='active'))await monitoring.register(vehicleId,60);
 saved.value=true;visible.value=false;paymentVisible.value=false;
}
async function proceed(){
 if(busy.value)return;error.value='';await subscriptions.fetchSubscriptions();
 if(subscriptions.error){error.value=t(subscriptions.error);return;}
 if(!canMonitor.value&&!quote.value.eligible){error.value=t('businessUi.minimum');return;}
 if(!canMonitor.value){
  busy.value=true;
  try {const priced=await subscriptions.quote(plan.value,audience.value);if(!priced.eligible)throw Error('Minimum vehicles required');serverAmount.value=priced.total;visible.value=false;paymentVisible.value=true;}
  catch {error.value=t('common.error');}finally{busy.value=false;}return;
 }
 busy.value=true;try{await saveAndMonitor();}catch{error.value=t('common.error');}finally{busy.value=false;}
}
async function confirm(){
 if(busy.value)return;busy.value=true;error.value='';
 try{await subscriptions.fetchSubscriptions();await vehicles.fetchVehicles();if(subscriptions.error||vehicles.error||!quote.value.eligible)throw Error('Subscription unavailable');if(!canMonitor.value)await subscriptions.confirmPlanPayment(plan.value,audience.value);await saveAndMonitor();}
 catch{error.value=t('common.error');}finally{busy.value=false;}
}
</script>
<template>
 <pv-button v-if="!saved" icon="pi pi-car" :label="t('consultation.add')" outlined @click="open"/>
 <router-link v-else class="p-button p-button-outlined" to="/app/vehicles?tab=monitoring">{{t('consultation.viewFleet')}}</router-link>
 <pv-message v-if="saved" severity="success">{{t('consultation.monitored')}}</pv-message>
 <pv-dialog v-model:visible="visible" modal :header="t('consultation.add')+' · '+plate" class="form-dialog" :closable="!busy">
  <form class="form-grid" @submit.prevent="proceed">
   <label for="report-vehicle-type">{{t('consultation.type')}}<pv-input-text id="report-vehicle-type" v-model="type" required maxlength="80"/></label>
   <label for="report-vehicle-site">{{t('consultation.site')}}<pv-input-text id="report-vehicle-site" v-model="site" maxlength="100"/></label>
   <label for="report-vehicle-owner">{{t('consultation.owner')}}<pv-input-text id="report-vehicle-owner" v-model="owner" maxlength="120"/></label>
   <template v-if="!canMonitor"><p>{{t('consultation.plan')}}</p>
    <label for="fleet-audience">{{t('planUi.audience')}}<select id="fleet-audience" v-model="audience"><option value="personal">{{t('planUi.personal')}}</option><option value="business">{{t('planUi.business')}}</option></select></label>
    <label for="fleet-plan">{{t('paymentUi.plan')}}<select id="fleet-plan" v-model="plan"><option v-for="item in ['weekly','monthly','annual']" :key="item" :value="item">{{t('paymentUi.'+item)}} · S/ {{planCatalog[audience][item]}}</option></select></label>
   </template>
   <p v-if="!canMonitor&&audience==='business'">{{t('businessUi.discount')}} · {{t('businessUi.minimum')}} {{t('businessUi.total',{count:quote.quantity,amount:'S/ '+amount.toFixed(2)})}} <router-link v-if="!quote.eligible" to="/app/vehicles">{{t('businessUi.register')}}</router-link></p>
   <p v-if="canMonitor">{{t('consultation.covered')}}</p>
   <pv-message v-if="error" severity="error">{{error}}</pv-message>
   <pv-button type="submit" :label="t(canMonitor?'consultation.activate':'consultation.payMonitor')" :loading="busy" :disabled="!canMonitor&&!quote.eligible"/>
  </form>
 </pv-dialog>
 <DemoPaymentDialog v-model:visible="paymentVisible" :title="t('paymentUi.subscription')" :description="t('planUi.summary',{plan:t('paymentUi.'+plan),audience:t('planUi.'+audience),price:'S/ '+amount})" :subscription-plan="plan" :subscription-amount="amount" :busy="busy" :error="error" @confirm="confirm"/>
</template>
