import { PROTO, getOwn, ownChild } from './own.js'

const keyMetaRegex = /\[(.*?)\]$/

const getAllKeys = (res, lngs) => {
  const keys = []
  lngs.forEach((l) => {
    const ks = Object.keys(res[l])
    ks.forEach((k) => {
      if (keys.indexOf(k) < 0) {
        keys.push(k)
      }
    })
  })
  return keys.sort().sort((a, b) => {
    const aMatch = a.match(keyMetaRegex)
    const bMatch = b.match(keyMetaRegex)
    let aTest = a
    let bTest = b
    if (aMatch) aTest = a.substring(0, aMatch.index)
    if (bMatch) bTest = b.substring(0, bMatch.index)
    if (aTest === bTest) return 0
    return aTest > bTest ? 1 : -1
  })
}

export default function locize2xcstrings (data) {
  const result = {
    sourceLanguage: data.sourceLng || Object.keys(data.resources || {})[0],
    strings: {},
    version: data.version || '1.0'
  }
  const lngs = Object.keys(data.resources).filter((l) => l !== PROTO).sort()
  const keys = getAllKeys(data.resources, lngs)
  lngs.forEach((l) => {
    keys.forEach((k) => {
      const regRes = k.match(keyMetaRegex)
      let key
      let keyMeta
      let subKey
      let subKeyMeta
      if (!regRes) {
        key = k
      } else {
        key = k.substring(0, regRes.index)
        keyMeta = regRes[1]
        const subRegRes = keyMeta.match(keyMetaRegex)
        if (subRegRes) {
          subKey = keyMeta.substring(0, subRegRes.index)
          subKeyMeta = subRegRes[1]
        }
      }
      // a `__proto__` name in the key or its variations is left out (own.js)
      if (key === PROTO || (keyMeta && keyMeta.split(/[.[\]]/).indexOf(PROTO) > -1)) return
      const string = ownChild(result.strings, key)
      const sourceText = result.sourceLanguage === PROTO ? undefined : getOwn(getOwn(data.resources, result.sourceLanguage), k)?.context?.text
      if (!string.comment && sourceText) {
        string.comment = sourceText
      }
      const res = data.resources[l]
      if (getOwn(res, k) === undefined || res[k] === null) return

      if (typeof res[k] === 'string') {
        res[k] = {
          value: res[k]
        }
      }
      if (!keyMeta && res[k].value !== undefined) {
        ownChild(ownChild(string, 'localizations'), l).stringUnit = {
          state: 'translated',
          value: res[k].value
        }
      } else if (keyMeta) {
        const localization = ownChild(ownChild(string, 'localizations'), l)
        if (!subKeyMeta) {
          const splitted = keyMeta.split('.')
          splitted.reduce((r, s) => {
            const child = ownChild(r, s)
            if (s === splitted[splitted.length - 1]) {
              child.stringUnit = {
                state: 'translated',
                value: res[k].value
              }
            }
            return child
          }, localization)
        } else {
          const splitted = subKey.split('.')
          splitted.reduce((r, s) => {
            const child = ownChild(r, s)
            if (s === splitted[splitted.length - 1]) {
              const splitted = subKeyMeta.split('.')
              splitted.reduce((r, s) => {
                const child = ownChild(r, s)
                if (s === splitted[splitted.length - 1]) {
                  child.stringUnit = {
                    state: 'translated',
                    value: res[k].value
                  }
                }
                return child
              }, child)
            }
            return child
          }, localization)
        }
      }
    })
  })
  const str = JSON.stringify(result, null, 2)
  return str.replace(/"\s*:\s*/g, '" : ').replace(/:\s*{},\s*/g, ': {\n\n    },\n    ')
}
