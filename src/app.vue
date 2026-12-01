<script setup>
import { watch } from 'vue';
import { usePrimeVue } from 'primevue/config';
import { useI18n } from 'vue-i18n';
import { primeVueLanguage } from './shared/infrastructure/primevue-language.js';
import Layout from './shared/presentation/components/layout.vue';
const primevue = usePrimeVue(), { locale } = useI18n();
const defaultPrimeLocale = JSON.parse(JSON.stringify(primevue.config.locale));
watch(locale, value => { primevue.config.locale = primeVueLanguage(value.startsWith('es'), defaultPrimeLocale); }, { immediate: true });
</script>
<template><Layout /></template>

