// Singleton: одна конфігурація для всіх компонентів застосунку.
export class PaymentConfig {
  static #instance;
  constructor() {
    if (PaymentConfig.#instance) return PaymentConfig.#instance;
    this.currency = 'EUR';
    this.mode = 'sandbox';
    this.maxAmountMinor = 1000000;
    PaymentConfig.#instance = this;
    Object.freeze(this);
  }
  static getInstance() {
    return new PaymentConfig();
  }
}
