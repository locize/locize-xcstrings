import { describe, it, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert'
import { xcstrings2locize, locize2xcstrings } from '../index.js'

// names from a file or a project must never reach a shared built-in (2026-12-03)
const builtins = [Object.prototype, Object, Function.prototype, Object.prototype.toString, Object.prototype.valueOf, Object.prototype.hasOwnProperty]
let before
const added = () => builtins.map((b, i) => Object.getOwnPropertyNames(b).filter((n) => before[i].indexOf(n) < 0))
const untouched = builtins.map(() => [])
beforeEach(() => { before = builtins.map((b) => Object.getOwnPropertyNames(b)) })
afterEach(() => { added().forEach((names, i) => names.forEach((n) => { delete builtins[i][n] })) })

const unit = (value) => ({ stringUnit: { state: 'translated', value } })

// written as text, as a file is read: JSON.parse keeps a `__proto__` name as an own property
const catalog = `{
  "sourceLanguage": "en",
  "strings": {
    "title": { "comment": "The title", "localizations": { "en": ${JSON.stringify(unit('Title'))}, "toString": ${JSON.stringify(unit('Title as text'))} } },
    "toString": { "comment": "As text", "localizations": { "en": ${JSON.stringify(unit('As text'))}, "de": ${JSON.stringify(unit('Als Text'))}, "toString": ${JSON.stringify(unit('Text'))} } },
    "constructor": { "localizations": { "en": ${JSON.stringify(unit('Builder'))}, "de": ${JSON.stringify(unit('Erbauer'))} } },
    "__proto__": { "comment": "Polluted", "localizations": { "en": ${JSON.stringify(unit('Polluted'))}, "de": ${JSON.stringify(unit('Verschmutzt'))} } },
    "valueOf": {},
    "hasOwnProperty": { "localizations": { "en": { "variations": { "plural": { "one": ${JSON.stringify(unit('One owner'))}, "other": ${JSON.stringify(unit('%d owners'))} } } } } },
    "count": { "localizations": { "__proto__": ${JSON.stringify(unit('Polluted'))}, "de": { "variations": { "plural": { "one": ${JSON.stringify(unit('Eins'))} } } } } }
  },
  "version": "1.0"
}`

const own = (obj, name) => Object.prototype.hasOwnProperty.call(obj, name)

describe('xcstrings2locize with names of built-in properties', () => {
  it('keeps a language and keys named toString, constructor or valueOf, and leaves out __proto__', () => {
    const res = xcstrings2locize(catalog)
    assert.deepStrictEqual(added(), untouched)
    assert.deepStrictEqual(Object.keys(res.resources), ['en', 'toString', 'de'])
    assert.deepStrictEqual(res.resources.en, {
      title: { value: 'Title', context: { text: 'The title' } },
      toString: { value: 'As text', context: { text: 'As text' } },
      constructor: { value: 'Builder' },
      valueOf: {},
      'hasOwnProperty[variations.plural.one]': { value: 'One owner' },
      'hasOwnProperty[variations.plural.other]': { value: '%d owners' }
    })
    assert.deepStrictEqual(res.resources.toString, { title: { value: 'Title as text' }, toString: { value: 'Text' } })
    assert.deepStrictEqual(res.resources.de, {
      toString: { value: 'Als Text' },
      constructor: { value: 'Erbauer' },
      'count[variations.plural.one]': { value: 'Eins' }
    })
    assert.strictEqual(own(res.resources.en, '__proto__'), false)
    assert.strictEqual(own(res.resources.de, '__proto__'), false)
    assert.strictEqual({}.value, undefined)
  })

  it('leaves out a source language named __proto__ and keeps one named toString', () => {
    const proto = xcstrings2locize(JSON.stringify({ sourceLanguage: '__proto__', strings: { title: {}, toString: { localizations: { de: unit('Text') } } } }))
    assert.deepStrictEqual(added(), untouched)
    assert.deepStrictEqual(Object.keys(proto.resources), ['de'])
    assert.deepStrictEqual(proto.resources.de, { toString: { value: 'Text' } })
    assert.strictEqual({}.title, undefined)

    const named = xcstrings2locize(JSON.stringify({ sourceLanguage: 'toString', strings: { title: {}, constructor: { comment: 'Builds', localizations: { toString: unit('Builder') } } } }))
    assert.deepStrictEqual(added(), untouched)
    assert.deepStrictEqual(named.resources, { toString: { title: {}, constructor: { value: 'Builder', context: { text: 'Builds' } } } })
  })

  it('leaves out a __proto__ key with variations and a variation named __proto__, as locize2xcstrings does', () => {
    // JSON text: in an object literal `__proto__:` would set the prototype instead of naming a key
    const u = (value) => JSON.stringify(unit(value))
    const plural = (one) => `{ "variations": { "plural": { "one": ${u(one)}, "__proto__": ${u('Polluted')} } } }`
    const res = xcstrings2locize(`{ "sourceLanguage": "en", "strings": {
      "__proto__": { "comment": "Polluted", "localizations": { "en": ${plural('Polluted')}, "de": { "variations": { "device": { "iphone": ${u('Polluted')} } } } } },
      "count": { "comment": "A count", "localizations": { "en": ${plural('One')} } },
      "tap": { "localizations": { "en": { "variations": { "device": { "__proto__": ${u('Polluted')}, "iphone": { "variations": { "plural": { "__proto__": ${u('Polluted')}, "other": ${u('Taps')} } } } } } } } }
    } }`)
    assert.deepStrictEqual(added(), untouched)
    assert.deepStrictEqual(res.resources, {
      en: {
        'count[variations.plural.one]': { value: 'One', context: { text: 'A count' } },
        'tap[variations.device.iphone[variations.plural.other]]': { value: 'Taps' }
      }
    })
  })
})

describe('locize2xcstrings with names of built-in properties', () => {
  it('writes a language and keys named toString, constructor or valueOf, and leaves out __proto__', () => {
    // parsed from text, as the CLI reads a project's translations: `__proto__` arrives as an own property
    const resources = JSON.parse(`{
      "en": {
        "title": { "value": "Title", "context": { "text": "The title" } },
        "toString": { "value": "As text", "context": { "text": "As text" } },
        "constructor": "Builder",
        "__proto__": { "value": "Polluted" },
        "valueOf[variations.plural.one]": "One value",
        "count[variations.__proto__.one]": "Polluted",
        "count[variations.plural.__proto__]": "Polluted",
        "count[variations.plural.constructor]": "Constructor form",
        "odd[variations.device.__proto__[variations.plural.one]]": "Polluted"
      },
      "toString": { "title": "Title as text", "toString": "Text" },
      "de": { "toString": "Als Text", "constructor": { "value": "Erbauer" } },
      "__proto__": { "title": "Polluted", "only": "Polluted" }
    }`)
    const xcs = JSON.parse(locize2xcstrings({ sourceLng: 'en', resources }))
    assert.deepStrictEqual(added(), untouched)
    assert.deepStrictEqual(Object.keys(xcs.strings).sort(), ['constructor', 'count', 'title', 'toString', 'valueOf'])
    assert.deepStrictEqual(xcs.strings.toString, {
      comment: 'As text',
      localizations: { de: unit('Als Text'), en: unit('As text'), toString: unit('Text') }
    })
    assert.deepStrictEqual(xcs.strings.constructor, { localizations: { de: unit('Erbauer'), en: unit('Builder') } })
    assert.deepStrictEqual(xcs.strings.title, { comment: 'The title', localizations: { en: unit('Title'), toString: unit('Title as text') } })
    assert.deepStrictEqual(xcs.strings.valueOf, { localizations: { en: { variations: { plural: { one: unit('One value') } } } } })
    assert.deepStrictEqual(xcs.strings.count, { localizations: { en: { variations: { plural: { constructor: unit('Constructor form') } } } } })
    assert.strictEqual({}.localizations, undefined)
    assert.strictEqual({}.stringUnit, undefined)
  })

  it('reads no comment from a source language named __proto__', () => {
    const resources = JSON.parse('{ "__proto__": { "title": { "value": "Polluted", "context": { "text": "Polluted" } } }, "de": { "title": "Titel" } }')
    const xcs = JSON.parse(locize2xcstrings({ sourceLng: '__proto__', resources }))
    assert.deepStrictEqual(added(), untouched)
    assert.deepStrictEqual(xcs.strings, { title: { localizations: { de: unit('Titel') } } })
  })

  it('round-trips a catalog with built-in names', () => {
    const back = xcstrings2locize(locize2xcstrings(xcstrings2locize(catalog)))
    assert.deepStrictEqual(added(), untouched)
    assert.deepStrictEqual(back, xcstrings2locize(catalog))
  })
})
