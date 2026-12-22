// Factory Method: базовий creator делегує створення процесора підкласам.
export class CardProcessor {
  process(request) { return { rail: 'CARD', route: 'Card authorization', amountMinor: request.amountMinor }; }
}
export class CryptoProcessor {
  process(request) { return { rail: 'CRYPTO', route: 'Crypto payment simulation', amountMinor: request.amountMinor }; }
}
export class PaymentCreator {
  createProcessor() { throw new Error('Підклас має реалізувати factory method.'); }
  prepare(request) { return this.createProcessor().process(request); }
}
export class CardPaymentCreator extends PaymentCreator {
  createProcessor() { return new CardProcessor(); }
}
export class CryptoPaymentCreator extends PaymentCreator {
  createProcessor() { return new CryptoProcessor(); }
}
export function selectCreator(method) {
  if (method === 'card') return new CardPaymentCreator();
  if (method === 'crypto') return new CryptoPaymentCreator();
  throw new Error('Невідомий метод оплати.');
}
