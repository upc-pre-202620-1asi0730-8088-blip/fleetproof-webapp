<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useVehicleStore } from '../../application/vehicle.store.js';
import { Vehicle } from '../../domain/model/vehicle.entity.js';
import { planVehicleCsv, importVehiclePlan } from '../../infrastructure/vehicle-csv.js';
const store=useVehicleStore(),{locale}=useI18n();
const input=ref(), visible=ref(false), busy=ref(false), error=ref(''), plan=ref(null), result=ref(null);
const copy=computed(()=>locale.value.startsWith('es')?{
 title:'Importar CSV',notice:'Columnas: plate,type,site,owner,risk. Riesgo opcional: low, medium o high. Máximo 500 registros y 1 MB. Se importan solo los registros válidos; no se sobrescriben vehículos existentes.',
 preview:'Vista previa',valid:'Registros válidos',rejected:'Registros rechazados',confirm:'Importar registros válidos',cancel:'Cerrar',accepted:'Registros creados',row:'Registro',
 emptyFile:'El archivo está vacío.',headers:'Faltan columnas requeridas, hay columnas desconocidas o encabezados repetidos.',tooManyRows:'El límite es 500 registros.',malformed:'Formato CSV inválido.',file:'Selecciona un archivo CSV de hasta 1 MB.',
 columns:'Cantidad de columnas incorrecta.',required:'Faltan campos requeridos.',plate:'La placa debe tener formato ABC-123.',length:'Un campo excede el largo permitido.',risk:'El riesgo debe ser low, medium o high.',duplicate:'Placa repetida en archivo o registrada.',saveFailed:'No se pudo guardar este registro.',notAttempted:'No se intentó importar por un error de conexión o permisos.'
}:{title:'Import CSV',notice:'Columns: plate,type,site,owner,risk. Optional risk: low, medium or high. Maximum 500 records and 1 MB. Only valid records are imported; existing vehicles are not overwritten.',
 preview:'Preview',valid:'Valid records',rejected:'Rejected records',confirm:'Import valid records',cancel:'Close',accepted:'Created records',row:'Record',
 emptyFile:'The file is empty.',headers:'Required columns are missing, unknown columns exist or headers are duplicated.',tooManyRows:'The limit is 500 records.',malformed:'Invalid CSV format.',file:'Choose a CSV file up to 1 MB.',
 columns:'Incorrect column count.',required:'Required fields are missing.',plate:'Use the plate format ABC-123.',length:'A field exceeds its maximum length.',risk:'Risk must be low, medium or high.',duplicate:'Plate duplicated in file or already registered.',saveFailed:'This record could not be saved.',notAttempted:'Not attempted after a connection or permission error.'});
async function preview(event){
 const file=event.target.files[0];event.target.value='';if(!file)return;
 visible.value=true;busy.value=true;error.value='';plan.value=null;result.value=null;
 try {
  if(!/\.csv$/i.test(file.name)||file.size>1_000_000) throw new Error('file');
  await store.fetchVehicles();if(store.error) throw new Error('saveFailed');
  plan.value=planVehicleCsv(await file.text(),store.vehicles.map(v=>v.plate));
 }catch(e){error.value=copy.value[e.message]?e.message:'malformed';}finally{busy.value=false;}
}
async function run(){busy.value=true;try {result.value=await importVehiclePlan(plan.value,data=>store.saveVehicle(new Vehicle(data)));plan.value=null;}finally{busy.value=false;}}
</script>
<template>
<input ref="input" type="file" accept=".csv,text/csv" hidden @change="preview" />
<pv-button icon="pi pi-upload" :label="copy.title" outlined :disabled="busy" @click="input.click()" />
<pv-dialog v-model:visible="visible" modal :header="copy.title" class="form-dialog" :closable="!busy">
 <p>{{ copy.notice }}</p><p v-if="busy" role="status">{{ copy.preview }}…</p>
 <pv-message v-if="error" severity="error">{{ copy[error] }}</pv-message>
 <template v-if="plan"><p>{{ copy.valid }}: {{ plan.rows.length }} · {{ copy.rejected }}: {{ plan.rejected.length }}</p><ul><li v-for="item in plan.rejected" :key="item.rowNumber">{{ copy.row }} {{ item.rowNumber }}: {{ copy[item.code] }}</li></ul></template>
 <section v-if="result" aria-live="polite"><p>{{ copy.accepted }}: {{ result.accepted }} · {{ copy.rejected }}: {{ result.rejected.length }}</p><ul><li v-for="item in result.rejected" :key="item.rowNumber">{{ copy.row }} {{ item.rowNumber }}: {{ copy[item.code] }}</li></ul></section>
 <div class="form-actions"><pv-button :label="copy.cancel" outlined :disabled="busy" @click="visible=false" /><pv-button v-if="plan" :label="copy.confirm" :disabled="busy||!plan.rows.length" :loading="busy" @click="run" /></div>
</pv-dialog>
</template>
