const BaseJSDOMEnvironment = require('@jest/environment-jsdom-abstract').default
const jsdom = require('jsdom')

module.exports = class JsdomEnvironment extends BaseJSDOMEnvironment {
  constructor(config, context) {
    super(config, context, jsdom)
  }
}
