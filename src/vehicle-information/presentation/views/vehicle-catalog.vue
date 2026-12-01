<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { VehicleCatalogApi } from '../../infrastructure/vehicle-catalog-api.js';
const api = new VehicleCatalogApi();
const { locale } = useI18n();
const make = ref(''), makes = ref([]), models = ref([]), busy = ref(false), error = ref(false), retrievedAt = ref('');
let request = 0;
const copy = computed(() => locale.value.startsWith('es') ? {
  title:'Catálogo de vehículos', make:'Marca', models:'Modelos', load:'Consultar modelos', retry:'Reintentar', empty:'Sin modelos disponibles para esta marca.',
  loading:'Consultando catálogo…', failure:'El catálogo no está disponible. Puedes seguir registrando vehículos en Flota.',
  notice:'Fuente: NHTSA vPIC. Catálogo de referencia de vehículos; no consulta placas peruanas, multas, titularidad ni riesgo.', date:'Consulta del proveedor'
} : {
  title:'Vehicle catalog', make:'Make', models:'Models', load:'Look up models', retry:'Retry', empty:'No models available for this make.',
  loading:'Loading catalog…', failure:'The catalog is unavailable. You can still register vehicles in Fleet.',
  notice:'Source: NHTSA vPIC. Reference vehicle catalog; it does not query Peruvian plates, fines, ownership or risk.', date:'Provider retrieved at'
});
async function loadMakes() {
  busy.value = true; error.value = false;
  try { const data = await api.makes(); makes.value = data.items; retrievedAt.value = data.retrievedAt; }
  catch { error.value = true; }
  finally { busy.value = false; }
}
async function loadModels() {
  const current = ++request;
  busy.value = true; error.value = false; models.value = [];
  try { const data = await api.models(make.value); if(current === request) { models.value=data.items; retrievedAt.value=data.retrievedAt; } }
  catch { if(current === request) error.value=true; }
  finally { if(current === request) busy.value=false; }
}
onMounted(loadMakes);
</script>
<template>
<section aria-labelledby="catalog-title">
  <div class="page-heading"><h1 id="catalog-title">{{ copy.title }}</h1></div>
  <p>{{ copy.notice }}</p>
  <form class="filters" @submit.prevent="loadModels">
    <label for="catalog-make">{{ copy.make }}<select id="catalog-make" v-model="make" :disabled="busy || !makes.length" required @change="models=[]"><option disabled value="">—</option><option v-for="item in makes" :key="item.id" :value="item.name">{{ item.name }}</option></select></label>
    <pv-button type="submit" :label="copy.load" :disabled="busy || !make" :loading="busy" />
  </form>
  <p v-if="busy" role="status">{{ copy.loading }}</p>
  <pv-message v-if="error" severity="warn">{{ copy.failure }} <pv-button :label="copy.retry" text @click="makes.length && make ? loadModels() : loadMakes()" /></pv-message>
  <p v-if="retrievedAt">{{ copy.date }}: <time :datetime="retrievedAt">{{ new Date(retrievedAt).toLocaleString(locale) }}</time></p>
  <section class="data-panel" :aria-label="copy.models"><pv-data-table :value="models" paginator :rows="10" data-key="id"><template #empty>{{ copy.empty }}</template><pv-column field="name" :header="copy.models" /></pv-data-table></section>
</section>
</template>
<style scoped>select { padding:10px; max-width:100%; min-height:44px; border:1px solid #566777; border-radius:4px; background:white; } .filters label { flex:1; } </style>
