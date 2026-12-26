import { describe, expect, it } from 'vitest';
import { FIELDS } from '../src/core/fields.js';
import { readForm, search } from '../src/core/match.js';
const ids = (t) => readForm(t).found.map((x) => x.id);

describe('explanations', () => {
  it('has complete text in the right script for every field', () => {
    expect(new Set(FIELDS.map((f) => f.id)).size).toBe(FIELDS.length);
    for (const f of FIELDS) for (const [k, re] of [['en', /[A-Za-z]/], ['hi', /\p{Script=Devanagari}/u], ['ta', /\p{Script=Tamil}/u]]) { expect(f[k], f.id).toHaveLength(3); f[k].slice(1).forEach((x) => { expect(x, `${f.id} ${k}`).toMatch(re); if (k === 'hi') expect(x).not.toMatch(/\p{Script=Tamil}/u); if (k === 'ta') expect(x).not.toMatch(/\p{Script=Devanagari}/u); }); }
  });
});
describe('reading a form', () => {
  it('finds fields in order', () => expect(ids("Full Name: ____\nFather's Name: ___\nDate of Birth\nPermanent Address:\nPIN Code: ____ Mobile No: ___\nIFSC Code\nNominee Name & Relationship\nSignature of applicant")).toEqual(['name', 'father', 'dob', 'permanent', 'pincode', 'mobile', 'ifsc', 'nominee', 'relation', 'signature']));
  it('keeps similar words apart', () => {
    expect(ids('PIN Code')).toEqual(['pincode']); expect(ids('ATM PIN')).toEqual(['secret']); expect(ids('Permanent Account Number (PAN)')).toEqual(['pan']);
    expect(ids("Mother's Maiden Name")).toEqual(['maiden']); expect(ids('Form 60')).toEqual(['form60']); expect(ids('company panel')).toEqual([]);
  });
  it('reads Hindi and Tamil labels', () => { expect(ids('पिता का नाम\nजन्म तिथि\nहस्ताक्षर')).toEqual(['father', 'dob', 'signature']); expect(ids('பிறந்த தேதி\nகணக்கு எண்\nகையொப்பம்')).toEqual(['dob', 'accno', 'signature']); });
  it('fixes common photo mistakes', () => expect(ids('lFSC\nFather’s Name')).toEqual(['ifsc', 'father']));
  it('lists labels it does not know', () => { const r = readForm('Blood Group: ____\n3. Name of Taluk ........\nPlease read the instructions carefully before filling'); expect(r.unknown).toEqual(['Blood Group', 'Name of Taluk']); });
  it('searches in every language', () => { expect(search('nominee')[0].id).toBe('nominee'); expect(search('நாமினி')[0].id).toBe('nominee'); expect(search('')).toHaveLength(FIELDS.length); expect(search('zzz')).toEqual([]); });
});
