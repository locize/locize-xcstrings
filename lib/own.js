// names from a file or a project (languages, keys, variation names) are walked through own properties only: an
// inherited `toString` or `constructor` would hand a shared built-in over to be written on, and a `__proto__` name
// reaches Object.prototype itself, so such a name is left out (2026-12-03). The same rule as inweso-cat's `setOwn`
// (i18n-utils) and `ownChild` (file-xlsx/reduce.js); unlike theirs, this `ownChild` also takes `__proto__` and hands
// back a detached object, a second guard behind the callers that leave the name out

export const PROTO = '__proto__'

const hasOwn = (obj, name) => obj !== undefined && obj !== null && Object.prototype.hasOwnProperty.call(obj, name)

export const getOwn = (obj, name) => hasOwn(obj, name) ? obj[name] : undefined

// the object at obj[name], created when obj has none of its own; for `__proto__` a detached object, so whatever is
// written into it goes nowhere
export const ownChild = (obj, name) => {
  if (name === PROTO) return {}
  if (!hasOwn(obj, name) || !obj[name]) obj[name] = {}
  return obj[name]
}
