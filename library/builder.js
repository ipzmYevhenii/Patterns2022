import { PaymentConfig } from './singleton.js';

// Builder: покрокове формування та перевірка платіжного запиту.
export class PaymentRequestBuilder {
  #fields = { metadata: {} };
  setAmount(value) {
    if (!/^\d+(?:\.\d{1,2})?$/.test(String(value).trim())) {
      throw new Error('Вкажіть коректну суму з не більше ніж двома десятковими знаками.');
    }
    this.#fields.amountMinor = Math.round(Number(value) * 100);
    return this;
  }
  setCurrency(currency) { this.#fields.currency = currency; return this; }
  setMethod(method) { this.#fields.method = method; return this; }
  setProvider(provider) { this.#fields.provider = provider; return this; }
  setScenario(scenario) { this.#fields.scenario = scenario; return this; }
  setReference(reference) { this.#fields.reference = String(reference ?? '').trim(); return this; }
  setMetadata(metadata) { this.#fields.metadata = structuredClone(metadata); return this; }
  build() {
    const x = this.#fields;
    const config = PaymentConfig.getInstance();
    const currency = x.currency ?? config.currency;
    if (!Number.isSafeInteger(x.amountMinor) || x.amountMinor <= 0 || x.amountMinor > config.maxAmountMinor)
      throw new Error('Сума має бути від 0,01 до 10 000,00.');
    if (!['EUR', 'USD', 'UAH'].includes(currency)) throw new Error('Невідома валюта.');
    if (!['card', 'crypto'].includes(x.method)) throw new Error('Невідомий метод оплати.');
    if (!['atlas', 'nova'].includes(x.provider)) throw new Error('Невідомий провайдер.');
    if (!['approved', 'declined'].includes(x.scenario)) throw new Error('Невідомий сценарій.');
    if (!/^[a-zA-Z0-9_-]{1,32}$/.test(x.reference ?? '')) throw new Error('Reference: 1–32 латинські літери, цифри, дефіс або _.');
    return Object.freeze({ ...structuredClone(x), currency, mode: config.mode });
  }
}
