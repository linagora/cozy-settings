// What a bundler does with the `browser` field of a package, done by Jest's
// own resolver
const browserField = {
  mainFields: ['browser', 'main'],
  aliasFields: ['browser']
}

module.exports = (request, options) => {
  try {
    return options.defaultResolver(request, { ...options, ...browserField })
  } catch {
    // A file the field leaves out of the bundle (`false`) cannot be resolved:
    // the file itself is loaded then
    return options.defaultResolver(request, options)
  }
}
