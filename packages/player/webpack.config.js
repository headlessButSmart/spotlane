const path = require('path')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')

const common = {
  mode: 'production',
  entry: './src/index.ts',
  resolve: {
    extensions: ['.ts', '.tsx', '.js'],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: { loader: 'ts-loader', options: { transpileOnly: true } },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, 'css-loader'],
      },
    ],
  },
}

module.exports = [
  // ESM build — consumed by bundlers (Vite, webpack, etc.)
  {
    ...common,
    name: 'esm',
    experiments: { outputModule: true },
    externalsType: 'module',
    externals: ['react', 'react-dom', 'react/jsx-runtime'],
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'index.js',
      library: { type: 'module' },
      clean: true,
    },
    plugins: [new MiniCssExtractPlugin({ filename: 'index.css' })],
  },
  // CJS build — consumed by Node / older bundlers
  {
    ...common,
    name: 'cjs',
    externalsType: 'commonjs2',
    externals: ['react', 'react-dom', 'react/jsx-runtime'],
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'index.cjs',
      library: { type: 'commonjs2' },
    },
    // CSS already emitted by the ESM build; skip re-emitting to avoid overwrite race
    plugins: [],
  },
]
