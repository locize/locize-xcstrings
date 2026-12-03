import { PROTO, ownChild } from './own.js'

const checkForComment = (data, result, l, key, keyMeta = '') => {
  if (l === result.sourceLng && data.strings[key].comment) {
    ownChild(ownChild(result.resources, l), `${key}${keyMeta}`).context = {
      text: data.strings[key].comment
    }
  }
}

export default function xcstrings2locize (data) {
  if (typeof data === 'string') data = JSON.parse(data)

  const result = {
    sourceLng: data.sourceLanguage,
    resources: {},
    version: data.version
  }
  ownChild(result.resources, data.sourceLanguage)

  const lngs = []
  const keys = Object.keys(data.strings)
  keys.forEach((key) => {
    // a `__proto__` name, of a key or of a variation, is left out (own.js)
    if (key === PROTO) return
    const lngsForKey = Object.keys(data.strings[key].localizations || {})
    lngsForKey.forEach((l) => {
      if (lngs.indexOf(l) < 0) {
        lngs.push(l)
        ownChild(result.resources, l)
      }
    })

    if (lngsForKey.length === 0) {
      ownChild(ownChild(result.resources, result.sourceLng), key)
    }

    lngsForKey.forEach((l) => {
      const res = ownChild(result.resources, l)
      if (data.strings[key].localizations[l]?.stringUnit?.value !== undefined) {
        ownChild(res, key).value = data.strings[key].localizations[l].stringUnit.value
        checkForComment(data, result, l, key)
      } else if (data.strings[key].localizations[l]?.variations && data.strings[key].localizations[l]?.variations?.plural) {
        const pluralForms = Object.keys(data.strings[key].localizations[l].variations.plural).filter((pf) => pf !== PROTO)
        pluralForms.forEach((pf, i) => {
          const keyMeta = `[variations.plural.${pf}]`
          if (data.strings[key].localizations[l].variations.plural[pf]?.stringUnit?.value !== undefined) {
            ownChild(res, `${key}${keyMeta}`).value = data.strings[key].localizations[l].variations.plural[pf].stringUnit.value
          }
          if (i === 0) checkForComment(data, result, l, key, keyMeta)
        })
      } else if (data.strings[key].localizations[l]?.variations && data.strings[key].localizations[l]?.variations?.device) {
        const devices = Object.keys(data.strings[key].localizations[l].variations.device).filter((d) => d !== PROTO)
        devices.forEach((d, i) => {
          const keyMeta = `[variations.device.${d}]`
          if (data.strings[key].localizations[l].variations.device[d]?.stringUnit?.value !== undefined) {
            ownChild(res, `${key}${keyMeta}`).value = data.strings[key].localizations[l].variations.device[d].stringUnit.value
            if (i === 0) checkForComment(data, result, l, key, keyMeta)
          } else if (data.strings[key].localizations[l].variations.device[d]?.variations?.plural) {
            const subPluralForms = Object.keys(data.strings[key].localizations[l].variations.device[d].variations.plural).filter((pf) => pf !== PROTO)
            subPluralForms.forEach((pf, j) => {
              const subKeyMeta = `[variations.device.${d}[variations.plural.${pf}]]`
              if (data.strings[key].localizations[l].variations.device[d].variations.plural[pf]?.stringUnit?.value !== undefined) {
                ownChild(res, `${key}${subKeyMeta}`).value = data.strings[key].localizations[l].variations.device[d].variations.plural[pf].stringUnit.value
              }
              if (i === 0 && j === 0) checkForComment(data, result, l, key, subKeyMeta)
            })
          }
        })
      }
    })
  })

  return result
}
