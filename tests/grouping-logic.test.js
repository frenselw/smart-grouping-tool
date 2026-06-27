const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function extractFunction(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notStrictEqual(start, -1, `missing function ${name}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    if (source[i] === '}') depth--;
    if (depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`unterminated function ${name}`);
}

function loadProductionFunctions(names, contextExtras = {}) {
  const context = {
    console,
    ...contextExtras
  };
  vm.createContext(context);
  names.forEach(name => {
    vm.runInContext(`${extractFunction(html, name)}; this.${name} = ${name};`, context);
  });
  return context;
}

function fakeOption() {
  return { value: '', textContent: '' };
}

function fakeSelect() {
  return {
    children: [],
    replaceChildren() { this.children = []; },
    appendChild(option) { this.children.push(option); }
  };
}

const context = loadProductionFunctions([
  'toFiniteNumber',
  'spreadSizes',
  'populateSelect',
  'calculateGroupSizes',
  'validateRuleFeasibility'
], {
  document: {
    createElement: () => fakeOption(),
    querySelector: () => ({ value: 'size' }),
    getElementById: () => ({ value: '' })
  },
  t(key, params = {}) {
    const messages = {
      aggregateImpossible: 'Aggregate rule impossible: "{value}" has {count} students, but the largest group has {max} seats.',
      separateImpossible: 'Separate rule impossible: "{value}" has {count} students, but there are only {groups} groups.',
      aggregateLinkedImpossible: 'Aggregate rules impossible: {count} linked students must be together, but the largest group has {max} seats.',
      rulesImpossible: 'Rules impossible: "{value}" must be separated, but another rule requires some of them to stay together.',
      validGroupSizeError: "Please set a valid 'Students per group'!",
      validNumGroupsError: "Please set a valid 'Total number of groups'!",
      tooManyGroupsError: "'Total number of groups' cannot exceed the number of students!",
      customSizeSumError: 'Custom group sizes do not sum to the total number of students!',
      customSizeValidError: 'Please enter valid custom group sizes!'
    };
    return (messages[key] || key).replace(/\{(\w+)\}/g, (_, name) => params[name] ?? '');
  },
  studentData: [],
  customGroupSizesInput: { value: '' },
  validateCustomSizes() {}
});

function setSizeMode(totalStudents, groupSize, unevenStrategy) {
  context.studentData = Array.from({ length: totalStudents }, (_, i) => ({ id: i }));
  context.document.querySelector = () => ({ value: 'size' });
  context.document.getElementById = (id) => ({
    'group-size': { value: String(groupSize) },
    'uneven-strategy': { value: unevenStrategy }
  })[id];
}

setSizeMode(11, 4, 'high');
assert.deepStrictEqual(Array.from(context.calculateGroupSizes()), [4, 4, 3]);
setSizeMode(11, 4, 'low');
assert.deepStrictEqual(Array.from(context.calculateGroupSizes()), [4, 4, 3]);
setSizeMode(10, 4, 'high');
assert.deepStrictEqual(Array.from(context.calculateGroupSizes()), [5, 5]);
setSizeMode(10, 4, 'low');
assert.deepStrictEqual(Array.from(context.calculateGroupSizes()), [4, 3, 3]);
setSizeMode(6, 4, 'high');
assert.deepStrictEqual(Array.from(context.calculateGroupSizes()), [3, 3]);
setSizeMode(6, 4, 'low');
assert.deepStrictEqual(Array.from(context.calculateGroupSizes()), [3, 3]);

assert.strictEqual(context.toFiniteNumber('001'), 1);
assert.strictEqual(context.toFiniteNumber('1e309'), null);
assert.strictEqual(context.toFiniteNumber('9'.repeat(400)), null);

const select = fakeSelect();
const rawHeaders = ['Score & Rank', '抽行 <A>', 'Name "quoted"'];
context.populateSelect(select, rawHeaders);
assert.deepStrictEqual(select.children.map(option => option.value), rawHeaders);
assert.deepStrictEqual(select.children.map(option => option.textContent), rawHeaders);

const emptySelect = fakeSelect();
context.populateSelect(emptySelect, [], 'No applicable fields');
assert.strictEqual(emptySelect.children[0].value, '');
assert.strictEqual(emptySelect.children[0].textContent, 'No applicable fields');

assert(!html.includes('value="${escapeHTML(h)}"'));
assert(!html.includes('value="${escapeHTML(val)}"'));
assert(html.includes('checkbox.value = val;'));
assert(html.includes('label.append(` ${val}`);'));

context.studentData = [
  { id: 'A', project: 'X', role: 'Leader' },
  { id: 'B', project: 'X', role: 'Leader' },
  { id: 'C', project: 'Y', role: 'Member' },
  { id: 'D', project: 'Z', role: 'Member' }
];
assert.throws(() => context.validateRuleFeasibility([{ type: 'Separate', field: 'role', values: ['Member'] }], [2]), /Separate/);
assert.throws(() => context.validateRuleFeasibility([{ type: 'Aggregate', field: 'role', values: ['Member'] }], [1, 1, 1, 1]), /Aggregate/);
assert.throws(() => context.validateRuleFeasibility([
  { type: 'Aggregate', field: 'project', values: ['X'] },
  { type: 'Separate', field: 'role', values: ['Leader'] }
], [2, 2]), /impossible/);

console.log('grouping logic checks passed');
