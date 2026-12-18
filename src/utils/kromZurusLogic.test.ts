import test from 'node:test';
import assert from 'node:assert/strict';
import { SERVICE_CATEGORIES } from '../data/kromZurus';
import {
  buildWhatsAppUrl,
  filterServiceCategories,
  formatJobApplicationWhatsApp,
  formatOrderMessage,
  resolveEffectiveRole,
  validateJobApplication,
  validateOrderForm,
} from './kromZurusLogic';

test('buildWhatsAppUrl encodes messages and uses Krom Zurus number', () => {
  assert.equal(buildWhatsAppUrl(), 'https://wa.me/233244629051');
  const url = buildWhatsAppUrl('Hello Krom Zurus & Team!');
  assert.equal(
    url,
    'https://wa.me/233244629051?text=Hello%20Krom%20Zurus%20%26%20Team!'
  );
});

test('validateOrderForm requires customerName and at least one service', () => {
  const emptyResult = validateOrderForm({
    customerName: '   ',
    phone: '',
    selectedServices: [],
    quantity: '',
    deadline: '',
    notes: '',
  });
  assert.equal(emptyResult.valid, false);
  assert.deepEqual(emptyResult.missingFields, [
    'Customer Name',
    'At least one service',
  ]);

  const validResult = validateOrderForm({
    customerName: 'Abena Osei',
    phone: '024 555 0199',
    selectedServices: ['Business cards'],
    quantity: '250',
    deadline: 'Friday',
    notes: 'Matte finish',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.missingFields, []);
});

test('formatOrderMessage includes entered fields and omits blank optional fields', () => {
  const msg = formatOrderMessage({
    customerName: 'Kojo Boateng',
    phone: '',
    selectedServices: ['Graphic design', 'T-shirt branding'],
    quantity: '40 shirts',
    deadline: '',
    notes: 'Cream cotton polos',
  });
  assert.match(msg, /\*Customer Name:\* Kojo Boateng/);
  assert.doesNotMatch(msg, /\*Phone:\*/);
  assert.match(msg, /• Graphic design/);
  assert.match(msg, /• T-shirt branding/);
  assert.match(msg, /\*Quantity:\* 40 shirts/);
  assert.doesNotMatch(msg, /\*Expected Delivery/);
  assert.match(msg, /\*Additional Details:\* Cream cotton polos/);
});

test('job application validation and role resolution handle Other cleanly', () => {
  assert.equal(resolveEffectiveRole('Other', '  Offset Technician  '), 'Offset Technician');
  assert.equal(resolveEffectiveRole('Graphic Designer', 'Ignored'), 'Graphic Designer');

  const missingOther = validateJobApplication({
    fullName: 'Kwame Mensah',
    phone: '',
    email: '',
    selectedRole: 'Other',
    customRole: '   ',
    skills: '5 years prepress',
    date: '2026-12-18',
  });
  assert.equal(missingOther.valid, false);
  assert.deepEqual(missingOther.missingFields, ['Role Applying For']);

  const ok = validateJobApplication({
    fullName: 'Kwame Mensah',
    phone: '024 111 2222',
    email: '',
    selectedRole: 'Graphic Designer',
    customRole: '',
    skills: 'CorelDRAW, Illustrator, prepress layout',
    date: '2026-12-18',
  });
  assert.equal(ok.valid, true);

  const waText = formatJobApplicationWhatsApp(
    {
      fullName: 'Kwame Mensah',
      phone: '024 111 2222',
      email: '',
      selectedRole: 'Graphic Designer',
      customRole: '',
      skills: 'CorelDRAW, Illustrator, prepress layout',
      date: '2026-12-18',
    },
    'Signed electronically by Kwame Mensah.'
  );
  assert.match(waText, /\*Applicant Name:\* Kwame Mensah/);
  assert.match(waText, /\*Role Applying For:\* Graphic Designer/);
  assert.match(waText, /Signed electronically by Kwame Mensah\./);
});

test('filterServiceCategories filters accurately by id or returns all', () => {
  assert.equal(filterServiceCategories(SERVICE_CATEGORIES, 'all').length, 5);
  const filtered = filterServiceCategories(SERVICE_CATEGORIES, 'printing');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].category, 'Printing');
});
