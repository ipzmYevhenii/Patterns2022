import test from 'node:test';
import assert from 'node:assert/strict';
import { PaymentConfig } from '../library/singleton.js';
import { PaymentTemplate } from '../library/prototype.js';
import { PaymentRequestBuilder } from '../library/builder.js';
import { CardPaymentCreator, CryptoPaymentCreator, CardProcessor, CryptoProcessor, PaymentCreator } from '../library/factory-method.js';
import { AtlasFactory, NovaFactory } from '../library/abstract-factory.js';
import { simulatePayment } from '../library/payment-service.js';

const template = new PaymentTemplate();
const builder = () => new PaymentRequestBuilder().setAmount('125.50').setCurrency('EUR').setMethod('card').setProvider('atlas').setScenario('approved').setReference('TEST-01');

test('Singleton: constructor and getInstance return the same object', () => {
  assert.equal(PaymentConfig.getInstance(), new PaymentConfig());
  assert.equal(PaymentConfig.getInstance(), PaymentConfig.getInstance());
  assert.equal(PaymentConfig.getInstance().mode, 'sandbox');
});
test('Prototype: deep clone does not mutate original', () => {
  const clone = template.clone({ amount: 500 });
  clone.metadata.tags.push('clone');
  assert.notEqual(clone, template);
  assert.equal(template.amount, 125.5);
  assert.deepEqual(template.metadata.tags, ['sandbox']);
});
test('Builder: valid request uses integer minor units', () => {
  const request = builder().build();
  assert.equal(request.amountMinor, 12550);
  assert.equal(request.currency, 'EUR');
  assert.ok(Object.isFrozen(request));
});
test('Builder: invalid amount and reference rejected', () => {
  for (const invalid of ['0', '-1', '1.234', 'NaN', '10000.01', '1e2']) {
    assert.throws(() => builder().setAmount(invalid).build());
  }
  assert.throws(() => builder().setReference('bad reference!').build());
});
test('Builder: missing method and invalid metadata currency rejected', () => {
  assert.throws(() => new PaymentRequestBuilder().setAmount(1).build());
  assert.throws(() => builder().setCurrency('XYZ').build());
});
test('Factory Method: concrete creators return different processors', () => {
  assert.ok(new CardPaymentCreator().createProcessor() instanceof CardProcessor);
  assert.ok(new CryptoPaymentCreator().createProcessor() instanceof CryptoProcessor);
  assert.throws(() => new PaymentCreator().createProcessor());
});
test('Abstract Factory: each component belongs to its provider family', () => {
  for (const [factory, name] of [[new AtlasFactory(), 'Atlas'], [new NovaFactory(), 'Nova']]) {
    for (const component of [factory.createRiskPolicy(), factory.createGateway(), factory.createReceiptFormatter()]) {
      assert.equal(component.family, name);
    }
  }
});
test('Integration: card and Atlas produce approved receipt with all patterns', () => {
  const result = simulatePayment(template);
  assert.equal(result.receipt.status, 'APPROVED');
  assert.equal(result.receipt.rail, 'CARD');
  assert.equal(result.receipt.provider, 'Atlas');
  assert.equal(result.trace.length, 5);
});
test('Integration: crypto and Nova route correctly', () => {
  const result = simulatePayment(template, { method: 'crypto', provider: 'nova' });
  assert.equal(result.receipt.rail, 'CRYPTO');
  assert.equal(result.receipt.provider, 'Nova');
  assert.equal(result.receipt.status, 'APPROVED');
});
test('Integration: explicit scenario returns simulated decline', () => {
  assert.equal(simulatePayment(template, { scenario: 'declined' }).receipt.reason, 'SIMULATED_DECLINE');
});
test('Integration: provider risk limit is enforced before gateway', () => {
  assert.equal(simulatePayment(template, { provider: 'nova', amount: 2500 }).receipt.reason, 'LIMIT_EXCEEDED');
  assert.equal(simulatePayment(template, { provider: 'atlas', amount: 2500 }).receipt.status, 'APPROVED');
});
test('Integration: cloned request preserves original and allows override', () => {
  const first = simulatePayment(template);
  const second = simulatePayment(first.template, { reference: 'COPY-1', amount: 17.25 });
  assert.equal(first.receipt.reference, 'DEMO-001');
  assert.equal(second.receipt.reference, 'COPY-1');
  assert.equal(second.receipt.amount, '17.25');
  assert.equal(template.reference, 'DEMO-001');
});
