module.exports = {
  // Extract only source keys in FR; EN is maintained by translate.mjs.
  locales: ['fr'],
  output: 'src/locales/$LOCALE.json',
  input: ['src/**/*.{js,jsx,ts,tsx,mjs,cjs}', '!src/i18n.js'],
  func: {
    list: ['t', 'i18n.t', 'i18next.t'],
  },
  defaultValue: (lng, ns, key) => key,
  keySeparator: false,
  namespaceSeparator: false,
  keepRemoved: true,
};
