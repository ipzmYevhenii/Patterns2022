import { PaymentConfig } from './singleton.js';
import { PaymentTemplate } from './prototype.js';
import { PaymentRequestBuilder } from './builder.js';
import { selectCreator } from './factory-method.js';
import { selectProviderFactory } from './abstract-factory.js';

// Єдиний сценарій, в якому задіяно всі п'ять породжуючих патернів.
export function simulatePayment(template, overrides = {}) {
  if (!(template instanceof PaymentTemplate)) throw new TypeError('Expected PaymentTemplate');
  const config = PaymentConfig.getInstance();
  const draft = template.clone(overrides);
  const request = new PaymentRequestBuilder()
    .setAmount(draft.amount).setCurrency(draft.currency).setMethod(draft.method)
    .setProvider(draft.provider).setScenario(draft.scenario).setReference(draft.reference)
    .setMetadata(draft.metadata).build();
  const creator = selectCreator(request.method);
  const route = creator.prepare(request);
  const factory = selectProviderFactory(request.provider);
  const risk = factory.createRiskPolicy();
  const gateway = factory.createGateway();
  const formatter = factory.createReceiptFormatter();
  const decision = risk.check(request);
  const outcome = decision.accepted
    ? gateway.authorize(request, route)
    : { status: 'DECLINED', reason: decision.reason, rail: route.rail };
  const receipt = formatter.format(request, outcome);
  const trace = [
    { pattern: 'Singleton', detail: 'Єдина конфігурація: ' + config.mode },
    { pattern: 'Prototype', detail: 'Незалежна копія шаблону ' + draft.reference },
    { pattern: 'Builder', detail: 'Валідний запит: ' + receipt.amount + ' ' + receipt.currency },
    { pattern: 'Factory Method', detail: creator.constructor.name + ' → ' + route.rail },
    { pattern: 'Abstract Factory', detail: factory.constructor.name + ' → Risk, Gateway, Receipt' }
  ];
  return { request, receipt, trace, template: draft };
}
