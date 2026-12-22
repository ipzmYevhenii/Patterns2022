// Prototype: глибока копія шаблону, включно з вкладеними налаштуваннями.
export class PaymentTemplate {
  constructor({ amount = 125.50, currency = 'EUR', method = 'card',
    provider = 'atlas', scenario = 'approved', reference = 'DEMO-001',
    metadata = { channel: 'web', tags: ['sandbox'] } } = {}) {
    Object.assign(this, { amount, currency, method, provider, scenario, reference,
      metadata: structuredClone(metadata) });
  }
  clone(overrides = {}) {
    return new PaymentTemplate({ ...this, ...structuredClone(overrides) });
  }
}
