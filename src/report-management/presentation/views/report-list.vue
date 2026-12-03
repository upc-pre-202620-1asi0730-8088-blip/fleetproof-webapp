<script setup>
import { onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useReportingStore } from '../../application/reporting.store.js';
const { t, locale } = useI18n(); const store = useReportingStore();
onMounted(store.fetchReports);
</script>
<template>
  <div class="page-heading"><h1>{{ t('report.title') }}</h1><router-link class="p-button" to="/app/consultation"><i class="pi pi-search"></i>{{ t('consultation.title') }}</router-link></div>
  <pv-message v-if="store.error" severity="error">{{ t(store.error) }}<pv-button text :label="t('common.retry')" @click="store.fetchReports" /></pv-message>
  <section class="data-panel"><pv-data-table :value="store.reports" :loading="store.loading" paginator :rows="10" data-key="id">
    <template #empty>{{ t('common.empty') }}</template><pv-column field="plate" :header="t('vehicle.plate')" />
    <pv-column :header="t('report.date')"><template #body="{ data }">{{ new Date(data.requestedAt).toLocaleDateString(locale) }}</template></pv-column>
    <pv-column :header="t('report.status')"><template #body="{ data }"><pv-tag :value="t('status.' + data.status)" :severity="data.status === 'reviewed' ? 'success' : 'info'" /></template></pv-column>
    <pv-column :header="t('common.actions')"><template #body="{ data }"><router-link :to="'/app/reports/' + data.id">{{ t('common.view') }}<i class="pi pi-arrow-right"></i></router-link></template></pv-column>
  </pv-data-table></section>
</template>
