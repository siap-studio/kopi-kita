/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detectLanguage, localAnswer } from '../src/lib/bot';

test('answers opening hours in English', () => {
  const r = localAnswer('What time do you open?');
  assert.equal(r.source, 'faq');
  assert.match(r.text, /7:30 AM/);
});

test('answers in Malay when asked in Malay', () => {
  assert.equal(detectLanguage('Pukul berapa kedai buka?'), 'ms');
  assert.match(localAnswer('Pukul berapa kedai buka?').text, /pagi/);
});

test('looks up menu prices', () => {
  assert.match(localAnswer('How much is the nasi lemak?').text, /RM12\.90/);
  assert.match(localAnswer('Berapa harga teh tarik?').text, /berharga RM4\.00/);
});

test('lists vegan items', () => {
  const r = localAnswer('Any vegan options?');
  assert.match(r.text, /Kopi O/);
  assert.doesNotMatch(r.text, /Teh Tarik/);
});

test('covers delivery, payment and halal', () => {
  assert.match(localAnswer('Do you deliver to Kajang?').text, /5 km/);
  assert.match(localAnswer('Boleh bayar guna DuitNow?').text, /DuitNow/);
  assert.match(localAnswer('Is the food halal?').text, /halal/i);
});

test('hands over to staff when unsure', () => {
  const r = localAnswer('Can you fix my car?');
  assert.equal(r.source, 'fallback');
  assert.match(r.text, /WhatsApp/);
});

test('greets back', () => {
  assert.match(localAnswer('Assalamualaikum').text, /Waalaikumussalam/);
  assert.match(localAnswer('hi').text, /assistant/);
});
