(function(f){if(typeof exports==="object"&&typeof module!=="undefined"){module.exports=f()}else if(typeof define==="function"&&define.amd){define([],f)}else{var g;if(typeof window!=="undefined"){g=window}else if(typeof global!=="undefined"){g=global}else if(typeof self!=="undefined"){g=self}else{g=this}g.xcstrings = f()}})(function(){var define,module,exports;return (function(){function r(e,n,t){function o(i,f){if(!n[i]){if(!e[i]){var c="function"==typeof require&&require;if(!f&&c)return c(i,!0);if(u)return u(i,!0);var a=new Error("Cannot find module '"+i+"'");throw a.code="MODULE_NOT_FOUND",a}var p=n[i]={exports:{}};e[i][0].call(p.exports,function(r){var n=e[i][1][r];return o(n||r)},p,p.exports,r,e,n,t)}return n[i].exports}for(var u="function"==typeof require&&require,i=0;i<t.length;i++)o(t[i]);return o}return r})()({1:[function(require,module,exports){
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
Object.defineProperty(exports, "locize2xcstrings", {
  enumerable: true,
  get: function get() {
    return _locize2xcstrings.default;
  }
});
Object.defineProperty(exports, "xcstrings2locize", {
  enumerable: true,
  get: function get() {
    return _xcstrings2locize.default;
  }
});
var _xcstrings2locize = _interopRequireDefault(require("./xcstrings2locize.js"));
var _locize2xcstrings = _interopRequireDefault(require("./locize2xcstrings.js"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
var _default = exports.default = {
  xcstrings2locize: _xcstrings2locize.default,
  locize2xcstrings: _locize2xcstrings.default
};
},{"./locize2xcstrings.js":2,"./xcstrings2locize.js":4}],2:[function(require,module,exports){
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = locize2xcstrings;
var _own = require("./own.js");
var keyMetaRegex = /\[(.*?)\]$/;
var getAllKeys = function getAllKeys(res, lngs) {
  var keys = [];
  lngs.forEach(function (l) {
    var ks = Object.keys(res[l]);
    ks.forEach(function (k) {
      if (keys.indexOf(k) < 0) {
        keys.push(k);
      }
    });
  });
  return keys.sort().sort(function (a, b) {
    var aMatch = a.match(keyMetaRegex);
    var bMatch = b.match(keyMetaRegex);
    var aTest = a;
    var bTest = b;
    if (aMatch) aTest = a.substring(0, aMatch.index);
    if (bMatch) bTest = b.substring(0, bMatch.index);
    if (aTest === bTest) return 0;
    return aTest > bTest ? 1 : -1;
  });
};
function locize2xcstrings(data) {
  var result = {
    sourceLanguage: data.sourceLng || Object.keys(data.resources || {})[0],
    strings: {},
    version: data.version || '1.0'
  };
  var lngs = Object.keys(data.resources).filter(function (l) {
    return l !== _own.PROTO;
  }).sort();
  var keys = getAllKeys(data.resources, lngs);
  lngs.forEach(function (l) {
    keys.forEach(function (k) {
      var _getOwn;
      var regRes = k.match(keyMetaRegex);
      var key;
      var keyMeta;
      var subKey;
      var subKeyMeta;
      if (!regRes) {
        key = k;
      } else {
        key = k.substring(0, regRes.index);
        keyMeta = regRes[1];
        var subRegRes = keyMeta.match(keyMetaRegex);
        if (subRegRes) {
          subKey = keyMeta.substring(0, subRegRes.index);
          subKeyMeta = subRegRes[1];
        }
      }
      if (key === _own.PROTO || keyMeta && keyMeta.split(/[.[\]]/).indexOf(_own.PROTO) > -1) return;
      var string = (0, _own.ownChild)(result.strings, key);
      var sourceText = result.sourceLanguage === _own.PROTO ? undefined : (_getOwn = (0, _own.getOwn)((0, _own.getOwn)(data.resources, result.sourceLanguage), k)) === null || _getOwn === void 0 || (_getOwn = _getOwn.context) === null || _getOwn === void 0 ? void 0 : _getOwn.text;
      if (!string.comment && sourceText) {
        string.comment = sourceText;
      }
      var res = data.resources[l];
      if ((0, _own.getOwn)(res, k) === undefined || res[k] === null) return;
      if (typeof res[k] === 'string') {
        res[k] = {
          value: res[k]
        };
      }
      if (!keyMeta && res[k].value !== undefined) {
        (0, _own.ownChild)((0, _own.ownChild)(string, 'localizations'), l).stringUnit = {
          state: 'translated',
          value: res[k].value
        };
      } else if (keyMeta) {
        var localization = (0, _own.ownChild)((0, _own.ownChild)(string, 'localizations'), l);
        if (!subKeyMeta) {
          var splitted = keyMeta.split('.');
          splitted.reduce(function (r, s) {
            var child = (0, _own.ownChild)(r, s);
            if (s === splitted[splitted.length - 1]) {
              child.stringUnit = {
                state: 'translated',
                value: res[k].value
              };
            }
            return child;
          }, localization);
        } else {
          var _splitted = subKey.split('.');
          _splitted.reduce(function (r, s) {
            var child = (0, _own.ownChild)(r, s);
            if (s === _splitted[_splitted.length - 1]) {
              var _splitted2 = subKeyMeta.split('.');
              _splitted2.reduce(function (r, s) {
                var child = (0, _own.ownChild)(r, s);
                if (s === _splitted2[_splitted2.length - 1]) {
                  child.stringUnit = {
                    state: 'translated',
                    value: res[k].value
                  };
                }
                return child;
              }, child);
            }
            return child;
          }, localization);
        }
      }
    });
  });
  var str = JSON.stringify(result, null, 2);
  return str.replace(/"\s*:\s*/g, '" : ').replace(/:\s*{},\s*/g, ': {\n\n    },\n    ');
}
module.exports = exports.default;
},{"./own.js":3}],3:[function(require,module,exports){
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ownChild = exports.getOwn = exports.PROTO = void 0;
var PROTO = exports.PROTO = '__proto__';
var hasOwn = function hasOwn(obj, name) {
  return obj !== undefined && obj !== null && Object.prototype.hasOwnProperty.call(obj, name);
};
var getOwn = exports.getOwn = function getOwn(obj, name) {
  return hasOwn(obj, name) ? obj[name] : undefined;
};
var ownChild = exports.ownChild = function ownChild(obj, name) {
  if (name === PROTO) return {};
  if (!hasOwn(obj, name) || !obj[name]) obj[name] = {};
  return obj[name];
};
},{}],4:[function(require,module,exports){
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = xcstrings2locize;
var _own = require("./own.js");
var checkForComment = function checkForComment(data, result, l, key) {
  var keyMeta = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : '';
  if (l === result.sourceLng && data.strings[key].comment) {
    (0, _own.ownChild)((0, _own.ownChild)(result.resources, l), "".concat(key).concat(keyMeta)).context = {
      text: data.strings[key].comment
    };
  }
};
function xcstrings2locize(data) {
  if (typeof data === 'string') data = JSON.parse(data);
  var result = {
    sourceLng: data.sourceLanguage,
    resources: {},
    version: data.version
  };
  (0, _own.ownChild)(result.resources, data.sourceLanguage);
  var lngs = [];
  var keys = Object.keys(data.strings);
  keys.forEach(function (key) {
    if (key === _own.PROTO) return;
    var lngsForKey = Object.keys(data.strings[key].localizations || {});
    lngsForKey.forEach(function (l) {
      if (lngs.indexOf(l) < 0) {
        lngs.push(l);
        (0, _own.ownChild)(result.resources, l);
      }
    });
    if (lngsForKey.length === 0) {
      (0, _own.ownChild)((0, _own.ownChild)(result.resources, result.sourceLng), key);
    }
    lngsForKey.forEach(function (l) {
      var _data$strings$key$loc, _data$strings$key$loc2, _data$strings$key$loc3, _data$strings$key$loc5, _data$strings$key$loc6;
      var res = (0, _own.ownChild)(result.resources, l);
      if (((_data$strings$key$loc = data.strings[key].localizations[l]) === null || _data$strings$key$loc === void 0 || (_data$strings$key$loc = _data$strings$key$loc.stringUnit) === null || _data$strings$key$loc === void 0 ? void 0 : _data$strings$key$loc.value) !== undefined) {
        (0, _own.ownChild)(res, key).value = data.strings[key].localizations[l].stringUnit.value;
        checkForComment(data, result, l, key);
      } else if ((_data$strings$key$loc2 = data.strings[key].localizations[l]) !== null && _data$strings$key$loc2 !== void 0 && _data$strings$key$loc2.variations && (_data$strings$key$loc3 = data.strings[key].localizations[l]) !== null && _data$strings$key$loc3 !== void 0 && (_data$strings$key$loc3 = _data$strings$key$loc3.variations) !== null && _data$strings$key$loc3 !== void 0 && _data$strings$key$loc3.plural) {
        var pluralForms = Object.keys(data.strings[key].localizations[l].variations.plural).filter(function (pf) {
          return pf !== _own.PROTO;
        });
        pluralForms.forEach(function (pf, i) {
          var _data$strings$key$loc4;
          var keyMeta = "[variations.plural.".concat(pf, "]");
          if (((_data$strings$key$loc4 = data.strings[key].localizations[l].variations.plural[pf]) === null || _data$strings$key$loc4 === void 0 || (_data$strings$key$loc4 = _data$strings$key$loc4.stringUnit) === null || _data$strings$key$loc4 === void 0 ? void 0 : _data$strings$key$loc4.value) !== undefined) {
            (0, _own.ownChild)(res, "".concat(key).concat(keyMeta)).value = data.strings[key].localizations[l].variations.plural[pf].stringUnit.value;
          }
          if (i === 0) checkForComment(data, result, l, key, keyMeta);
        });
      } else if ((_data$strings$key$loc5 = data.strings[key].localizations[l]) !== null && _data$strings$key$loc5 !== void 0 && _data$strings$key$loc5.variations && (_data$strings$key$loc6 = data.strings[key].localizations[l]) !== null && _data$strings$key$loc6 !== void 0 && (_data$strings$key$loc6 = _data$strings$key$loc6.variations) !== null && _data$strings$key$loc6 !== void 0 && _data$strings$key$loc6.device) {
        var devices = Object.keys(data.strings[key].localizations[l].variations.device).filter(function (d) {
          return d !== _own.PROTO;
        });
        devices.forEach(function (d, i) {
          var _data$strings$key$loc7, _data$strings$key$loc8;
          var keyMeta = "[variations.device.".concat(d, "]");
          if (((_data$strings$key$loc7 = data.strings[key].localizations[l].variations.device[d]) === null || _data$strings$key$loc7 === void 0 || (_data$strings$key$loc7 = _data$strings$key$loc7.stringUnit) === null || _data$strings$key$loc7 === void 0 ? void 0 : _data$strings$key$loc7.value) !== undefined) {
            (0, _own.ownChild)(res, "".concat(key).concat(keyMeta)).value = data.strings[key].localizations[l].variations.device[d].stringUnit.value;
            if (i === 0) checkForComment(data, result, l, key, keyMeta);
          } else if ((_data$strings$key$loc8 = data.strings[key].localizations[l].variations.device[d]) !== null && _data$strings$key$loc8 !== void 0 && (_data$strings$key$loc8 = _data$strings$key$loc8.variations) !== null && _data$strings$key$loc8 !== void 0 && _data$strings$key$loc8.plural) {
            var subPluralForms = Object.keys(data.strings[key].localizations[l].variations.device[d].variations.plural).filter(function (pf) {
              return pf !== _own.PROTO;
            });
            subPluralForms.forEach(function (pf, j) {
              var _data$strings$key$loc9;
              var subKeyMeta = "[variations.device.".concat(d, "[variations.plural.").concat(pf, "]]");
              if (((_data$strings$key$loc9 = data.strings[key].localizations[l].variations.device[d].variations.plural[pf]) === null || _data$strings$key$loc9 === void 0 || (_data$strings$key$loc9 = _data$strings$key$loc9.stringUnit) === null || _data$strings$key$loc9 === void 0 ? void 0 : _data$strings$key$loc9.value) !== undefined) {
                (0, _own.ownChild)(res, "".concat(key).concat(subKeyMeta)).value = data.strings[key].localizations[l].variations.device[d].variations.plural[pf].stringUnit.value;
              }
              if (i === 0 && j === 0) checkForComment(data, result, l, key, subKeyMeta);
            });
          }
        });
      }
    });
  });
  return result;
}
module.exports = exports.default;
},{"./own.js":3}]},{},[1])(1)
});
