module.exports = {
  locales: ['fr', 'en'],
  output: 'src/locales/$LOCALE.json',
  input: ['src/**/*.{js,jsx}'],
  func: {
    list: ['t'],
  },
  defaultValue: (lng, ns, key) => key,
  keySeparator: false,
  namespaceSeparator: false,
  keepRemoved: true,
};
