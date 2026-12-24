const test = require('node:test'), assert = require('node:assert');
const run = require('./n8n-shim');
const H = 'a'.repeat(32);
const stock = [
  { id: 'P001', name: 'Sample Bag 25 Noir Togo Gold Hardware', brand: 'Sample', status: 'Available', price_aed: 52000 },
  { id: 'P002', name: 'Sample Bag 20 Rose Epsom', brand: 'Sample', status: 'Sold', price_aed: 61000 }
];
const form = (body, state) => run('02-request-form/check-request.js', { nodes: { 'Form API': [{ body }], 'Read Products': stock }, state })[0].json;
const base = { h: H, kind: 'buy', piece: stock[0].name, item: 'P001', name: 'Sample Client', phone: '+971500000000' };

test('form: an available piece is registered with its price from the sheet', () => {
  const r = form(base, {});
  assert.ok(r.ok); assert.match(r.answer.ref, /^ST-\d{4}$/);
  assert.equal(r.answer.kind, 'buy'); assert.equal(r.answer.price, 'AED 52,000');
});
test('form: a sold piece becomes a sourcing request', () => {
  const r = form({ ...base, piece: stock[1].name, item: 'P002' }, {});
  assert.equal(r.answer.kind, 'source'); assert.match(r.answer.price, /\(sold\)/);
});
test('form: sending twice gives the same reference', () => {
  const state = {}; const a = form(base, state), b = form(base, state);
  assert.equal(b.ok, false); assert.equal(a.answer.ref, b.answer.ref);
});
test('form: missing details are refused', () => assert.equal(form({ ...base, phone: '12' }, {}).ok, false));
test('form: the daily limit holds', () => {
  const state = { day: new Date().toISOString().slice(0, 10), n: 60, seen: {} };
  assert.match(form(base, state).answer.error, /daily limit/);
});

const phone = (text, read, lead = {}) => {
  const input = [{ choices: [{ message: { content: JSON.stringify(read) } }] }];
  const out = run('01-web-chat/read-phone.js', { input, nodes: { Route: [{ text, session: { lead } }] } });
  return JSON.parse(out[0].json.choices[0].message.content).phone_state;
};
test('phone: a number without a country is asked about, never assumed', () => {
  const s = phone('my number is 0500000000', { phone: '0500000000' });
  assert.equal(s.ask, 'country'); assert.equal(s.full, '');
});
test('phone: the country said in words completes the number', () => {
  assert.equal(phone('it is from the UAE', { phone: '' }, { phone_raw: '0500000000' }).full, '+971500000000');
});
test('phone: Arabic digits with a code are read', () => {
  assert.equal(phone('رقمي +٩٧١٥٠٠٠٠٠٠٠٠', { phone: '+971500000000' }).full, '+971500000000');
});

const claim = (reply, q) => {
  const input = [{ choices: [{ message: { content: JSON.stringify({ reply, show: [], quick: [] }) } }] }];
  const out = run('01-web-chat/check-registration-claims.js', { input, nodes: { Route: [{ text: 'ok thanks' }], 'Search Sheet': [{ lang: 'en', event: '', bookings: [], pending: null, ...q }] } });
  return JSON.parse(out[0].json.choices[0].message.content).reply;
};
test('claims: a false "registered" is replaced', () => assert.match(claim('Your request is registered.', {}), /Nothing is registered yet/));
test('claims: a true one stays', () => assert.equal(claim('Your request is registered.', { bookings: [{ status: 'Registered' }] }), 'Your request is registered.'));

test('prices: an amount that is not in the sheet never reaches the client', () => {
  const q = { lang: 'en', give: [stock[0]], live: [52000], lead: {}, evLead: {}, bookings: [], u: {} };
  const input = [{ choices: [{ message: { content: JSON.stringify({ reply: 'This piece is a lovely choice for every day use. It costs 39,500 AED today.', show: ['P001'], quick: [] }) } }] }];
  const r = run('01-web-chat/check-and-finish.js', { input, nodes: { Route: [{ text: 'price?', session: {}, v: H, sid: 'x' }], 'Search Sheet': [q] } })[0].json;
  assert.doesNotMatch(r.answer.reply, /39,500/); assert.equal(r.answer.cards[0].price, 'AED 52,000');
});
