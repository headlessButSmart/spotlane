const path = require('path')

// Self-contained IIFE build: React + ReactDOM + DemoPlayer + CSS all bundled into
// one classic script (no ES modules, no externals) so the output can be inlined
// into a single .html file that works when opened directly from disk, offline,
// with no npm/Node install on the viewer's machine. Consumed by the editor's
// "Export standalone HTML" feature, not published to npm.
module.exports = {
  mode: 'production',
  entry: './src/standalone.tsx',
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
        // style-loader injects CSS via a <style> tag at runtime instead of a
        // separate file — keeps the whole player self-contained in one .js blob.
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'standalone.js',
    clean: false,
  },
}
