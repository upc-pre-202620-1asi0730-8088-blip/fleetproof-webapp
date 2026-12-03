import { defineStore } from 'pinia';
import { useVehicleStore } from '../../vehicle-information/application/vehicle.store.js';
import { shallowRef, ref } from 'vue';
import { Subscription } from '../domain/model/subscription.entity.js';
import { SubscriptionAssembler as Assembler } from '../infrastructure/subscription.assembler.js';
import { SubscriptionApi } from '../infrastructure/subscription-api.js';
const api = new SubscriptionApi();
export const useSubscriptionStore = defineStore('subscriptions', () => {
    const subscriptions = shallowRef([]), error = ref('');
    async function fetchSubscriptions() {
        error.value = '';
        try { subscriptions.value = (await api.getAll()).data.map(Assembler.toEntityFromResource); }
        catch { error.value = 'errors.load'; }
    }
    function isActive(service) { return !error.value && subscriptions.value.some(s => (s.service === service || (service === 'monitoring' && s.service === 'fleet')) && s.status === 'active' && s.paymentStatus === 'completed' && new Date(s.expiresAt).getTime() > Date.now() && s.vehicleLimit > 0 && (s.audience !== 'business' || useVehicleStore().vehicles.length >= 5)); }
    async function quote(plan, audience) { return (await api.quote(plan, audience)).data; }
    async function save(subscription) {
        const saved = Assembler.toEntityFromResource((await api.save(Assembler.toResourceFromEntity(subscription))).data);
        subscriptions.value = [...subscriptions.value.filter(s => s.id !== saved.id), saved]; return saved;
    }
    async function request(service) {
        if (subscriptions.value.some(s => s.service === service && s.status !== 'cancelled')) return;
        await save(new Subscription({service}));
    }
    async function simulatePayment(id, success) {
        const current = subscriptions.value.find(s => s.id === id);
        if (!current || current.status === 'active') return;
        await save(new Subscription({...Assembler.toResourceFromEntity(current), paymentStatus: success ? 'completed' : 'failed', status: success ? 'active' : 'pending'}));
    }
    async function confirmPlanPayment(plan, audience) {
        const current = subscriptions.value.find(item => item.service === 'fleet' && item.status !== 'cancelled');
        return save(new Subscription({id:current?.id, service:'fleet', plan, audience, status:'active', paymentStatus:'completed'}));
    }
    return {quote, subscriptions, error, fetchSubscriptions, isActive, request, simulatePayment, confirmPlanPayment};
});
