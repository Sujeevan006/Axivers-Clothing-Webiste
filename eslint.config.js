const { FlatCompat } = require('@eslint/eslintrc')
const compat = new FlatCompat({baseDirectory:__dirname})
module.exports = [
 { ignores: ['.next/**','out/**','dist/**','node_modules/**','next-env.d.ts'] },
 ...compat.extends('next/core-web-vitals'),
]
