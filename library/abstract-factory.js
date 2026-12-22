// Abstract Factory: кожна фабрика створює сімейство сумісних продуктів.
// Провайдери вигадані, зовнішніх API та справжніх платежів немає.
class RiskPolicy {
  constructor(family, limitMinor) { Object.assign(this, { family, limitMinor }); }
  check(request) {
    return request.amountMinor <= this.limitMinor
      ? { accepted: true, reason: null }
      : { accepted: false, reason: 'LIMIT_EXCEEDED' };
  }
}
class SandboxGateway {
  constructor(family) { this.family = family; }
  authorize(request, route) {
    return request.scenario === 'declined'
      ? { status: 'DECLINED', reason: 'SIMULATED_DECLINE', rail: route.rail }
      : { status: 'APPROVED', reason: null, rail: route.rail };
  }
}
class ReceiptFormatter {
  constructor(family) { this.family = family; }
  format(request, outcome) {
    return { provider: this.family, reference: request.reference,
      amount: (request.amountMinor / 100).toFixed(2), currency: request.currency,
      status: outcome.status, rail: outcome.rail, reason: outcome.reason };
  }
}
// Конкретні продукти кожного сімейства. Спільні базові класи
// зберігають єдиний інтерфейс та усувають дублювання логіки.
export class AtlasRiskPolicy extends RiskPolicy { constructor() { super('Atlas', 500000); } }
export class AtlasGateway extends SandboxGateway { constructor() { super('Atlas'); } }
export class AtlasReceiptFormatter extends ReceiptFormatter { constructor() { super('Atlas'); } }
export class NovaRiskPolicy extends RiskPolicy { constructor() { super('Nova', 200000); } }
export class NovaGateway extends SandboxGateway { constructor() { super('Nova'); } }
export class NovaReceiptFormatter extends ReceiptFormatter { constructor() { super('Nova'); } }

export class ProviderFactory {
  createRiskPolicy() { throw new Error('Not implemented'); }
  createGateway() { throw new Error('Not implemented'); }
  createReceiptFormatter() { throw new Error('Not implemented'); }
}
export class AtlasFactory extends ProviderFactory {
  createRiskPolicy() { return new AtlasRiskPolicy(); }
  createGateway() { return new AtlasGateway(); }
  createReceiptFormatter() { return new AtlasReceiptFormatter(); }
}
export class NovaFactory extends ProviderFactory {
  createRiskPolicy() { return new NovaRiskPolicy(); }
  createGateway() { return new NovaGateway(); }
  createReceiptFormatter() { return new NovaReceiptFormatter(); }
}
export function selectProviderFactory(provider) {
  if (provider === 'atlas') return new AtlasFactory();
  if (provider === 'nova') return new NovaFactory();
  throw new Error('Невідомий провайдер.');
}
