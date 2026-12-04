import { watch } from 'vue';
import i18n from './i18n.js';
import { createRouter, createWebHistory } from 'vue-router';
import fleetRoutes from './vehicle-information/presentation/fleet-routes.js';
import reportingRoutes from './report-management/presentation/reporting-routes.js';
import resolutionRoutes from './fleet-management/presentation/resolution-routes.js';
import iamRoutes from './user-management/presentation/iam-routes.js';
import { authenticationGuard } from './user-management/infrastructure/authentication.guard.js';
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/app/dashboard' },
    { path: '/app/dashboard', component: () => import('./shared/presentation/views/dashboard.vue'), meta: { title: 'Dashboard' } },
    ...fleetRoutes, ...reportingRoutes, ...resolutionRoutes, ...iamRoutes,
    { path: '/app/fleets', redirect: '/app/vehicles?tab=fleets' },
    { path: '/app/profile', component: () => import('./user-management/presentation/views/profile.vue'), meta: { title: 'Perfil' } },
    { path: '/app/subscriptions', component: () => import('./subscription-management/presentation/views/subscription-list.vue'), meta: { title: 'Suscripciones' } },
    { path: '/app/monitoring', redirect: '/app/vehicles?tab=monitoring' },
    { path: '/app/alerts', component: () => import('./vehicle-monitoring/presentation/views/monitoring-list.vue'), meta: { title: 'Alertas' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./shared/presentation/views/page-not-found.vue'), meta: { title: '404', public: true } }
  ]
});
router.beforeEach(authenticationGuard);
const titleKeys = { Consulta: 'consultation.title', Dashboard: 'nav.dashboard', Perfil: 'profile.title', Suscripciones: 'nav.subscriptions',
  Alertas: 'nav.alerts', Flota: 'nav.vehicles', Reportes: 'nav.reports', Reporte: 'nav.reports',
  Casos: 'nav.cases', Login: 'auth.signIn', Registro: 'auth.signUp', '404': 'notFound.title' };
function updateTitle(to) {
  document.title = 'FleetProof | ' + (titleKeys[to.meta.title] ? i18n.global.t(titleKeys[to.meta.title]) : to.meta.title);
}
router.afterEach(updateTitle);
watch(i18n.global.locale, () => updateTitle(router.currentRoute.value));
export default router;
