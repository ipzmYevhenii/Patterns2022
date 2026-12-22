import { PaymentTemplate } from './library/prototype.js';
import { simulatePayment } from './library/payment-service.js';
const $ = id => document.getElementById(id);
const form = $('payment-form');
const keys = ['amount', 'currency', 'method', 'provider', 'scenario', 'reference'];
const base = new PaymentTemplate();
let lastTemplate = null;
let history = [];
let cloneCount = 0;
function fill(template) { for (const key of keys) $(key).value = template[key]; }
function read() { return Object.fromEntries(keys.map(key => [key, $(key).value])); }
function displayHistory() {
  const body = $('history-body');
  body.replaceChildren();
  if (!history.length) {
    const row = body.insertRow(); const cell = row.insertCell();
    cell.colSpan = 5; cell.className = 'empty'; cell.textContent = 'Запустіть першу симуляцію.'; return;
  }
  for (const r of history) {
    const row = body.insertRow();
    for (const value of [r.reference, r.rail, r.provider, r.amount + ' ' + r.currency]) row.insertCell().textContent = value;
    const badge = document.createElement('span'); badge.className = 'status ' + r.status.toLowerCase();
    badge.textContent = r.status; row.insertCell().append(badge);
  }
}
function render(result) {
  const r = result.receipt;
  $('status').className = 'status ' + r.status.toLowerCase();
  $('status').textContent = r.status;
  $('result-amount').textContent = r.amount + ' ' + r.currency;
  $('result-provider').textContent = r.provider;
  $('result-rail').textContent = r.rail;
  $('result-ref').textContent = r.reference;
  $('result-reason').textContent = r.reason || '—';
  const list = $('trace-list').children;
  result.trace.forEach((item, index) => {
    list[index].classList.add('done');
    list[index].querySelector('small').textContent = item.detail;
    list[index].querySelector('.trace-check').textContent = '✓';
  });
  $('trace-count').textContent = '5 / 5';
  history.unshift(r); displayHistory();
}
form.addEventListener('submit', event => {
  event.preventDefault();
  $('error').hidden = true;
  try {
    const result = simulatePayment(base, read());
    lastTemplate = result.template;
    $('clone').disabled = false;
    render(result);
  } catch (error) { $('error').textContent = error.message; $('error').hidden = false; }
});
$('sample').addEventListener('click', () => { fill(base.clone()); $('error').hidden = true; });
$('clone').addEventListener('click', () => {
  if (!lastTemplate) return;
  cloneCount++;
  const reference = lastTemplate.reference.slice(0, 24) + '-C' + cloneCount;
  fill(lastTemplate.clone({ reference }));
  $('error').hidden = true;
  $('reference').focus();
});
$('clear').addEventListener('click', () => { history = []; displayHistory(); });
