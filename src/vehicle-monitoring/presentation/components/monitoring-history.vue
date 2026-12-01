<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { MonitoringHistoryApi } from '../../infrastructure/monitoring-history.js';
const props=defineProps({monitoringId:{type:String,required:true},plate:String});
const api=new MonitoringHistoryApi(), {locale}=useI18n();
const visible=ref(false), busy=ref(false), error=ref(false), checks=ref([]);
let request=0;
const copy=computed(()=>locale.value.startsWith('es')?{
 title:'Historial de revisiones',loading:'Cargando revisiones…',empty:'Todavía no hay revisiones registradas.',error:'No se pudo cargar el historial.',retry:'Reintentar',date:'Fecha de revisión',result:'Resultado',
 no_changes:'Sin cambios',change_detected:'Cambio detectado',source_unavailable:'Fuente no disponible'
}:{title:'Check history',loading:'Loading checks…',empty:'No checks have been recorded yet.',error:'Could not load check history.',retry:'Retry',date:'Checked at',result:'Result',
 no_changes:'No changes',change_detected:'Change detected',source_unavailable:'Source unavailable'});
async function load(){
 const current=++request; busy.value=true;error.value=false;checks.value=[];
 try { const rows=await api.checks(props.monitoringId); if(current===request) checks.value=rows; }
 catch { if(current===request) error.value=true; }
 finally { if(current===request) busy.value=false; }
}
function open(){visible.value=true;load();}
function close(){request++;busy.value=false;checks.value=[];}
</script>
<template>
<pv-button icon="pi pi-history" :label="copy.title" outlined @click="open" />
<pv-dialog v-model:visible="visible" modal :header="copy.title + ' · ' + (plate || '')" class="form-dialog history-dialog" @hide="close">
 <p v-if="busy" role="status">{{ copy.loading }}</p>
 <pv-message v-else-if="error" severity="error">{{ copy.error }} <pv-button :label="copy.retry" text @click="load" /></pv-message>
 <pv-data-table v-else :value="checks" data-key="id" paginator :rows="10"><template #empty>{{ copy.empty }}</template>
 <pv-column :header="copy.date"><template #body="{data}"><time :datetime="data.checkedAt">{{ new Date(data.checkedAt).toLocaleString(locale) }}</time></template></pv-column>
 <pv-column :header="copy.result"><template #body="{data}">{{ copy[data.result] }}</template></pv-column></pv-data-table>
</pv-dialog>
</template>
<style>
.history-dialog .p-datatable-table { min-width: 0; width: 100%; }
.history-dialog .p-datatable-thead > tr > th { white-space: normal; }
</style>
