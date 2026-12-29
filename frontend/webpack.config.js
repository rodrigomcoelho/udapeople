var webpack = require('webpack');
var path = require('path');
const Dotenv = require('dotenv-webpack');
require('dotenv').config();

// variables
var isProduction =
  process.argv.indexOf('production') >= 0 || process.env.NODE_ENV === 'production';
var sourcePath = path.join(__dirname, './src');
var outPath = path.join(__dirname, './dist');

// plugins
var HtmlWebpackPlugin = require('html-webpack-plugin');
var MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  context: sourcePath,
  entry: {
    app: './main.tsx',
  },
  output: {
    path: outPath,
    filename: '[name].bundle.js',
    clean: true,
    chunkFilename: '[chunkhash].js',
    publicPath: process.env.FRONTEND_URL || '/',
  },
  target: 'web',
  resolve: {
    extensions: ['.js', '.ts', '.tsx'],
    // Fix webpack's default behavior to not load packages with jsnext:main module
    // (jsnext:main directs not usually distributable es6 format, but es6 sources)
    mainFields: ['module', 'browser', 'main'],
    alias: {
      app: path.resolve(__dirname, 'src/app/'),
      assets: path.resolve(__dirname, 'src/assets/'),
    },
    fallback: { fs: false, net: false },
  },
  module: {
    rules: [
      // .ts, .tsx
      {
        test: /\.tsx?$/,
        use: [
          !isProduction && {
            loader: 'babel-loader',
            options: {
              plugins: ['react-hot-loader/babel'],
            },
          },
          'ts-loader',
        ].filter(Boolean),
      },
      // locale css
      {
        test: /\.local.css$/,
        use: [
          isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
          {
            loader: 'css-loader',
            options: {
              modules: {
                localIdentName: '[local]__[hash:base64:5]',
                namedExport: false,
                exportLocalsConvention: 'as-is',
              },
            },
            // query: {
            //   modules: true,
            //   sourceMap: !isProduction,
            //   importLoaders: 1,
            //   localIdentName: isProduction ?
            //     "[hash:base64:5]" : "[local]__[hash:base64:5]"
            // }
          },
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  require('postcss-import')(),
                  require('postcss-url')(),
                  require('postcss-preset-env')({
                    /* use stage 2 features (defaults) */
                    stage: 2,
                  }),
                  require('postcss-reporter')(),
                  require('postcss-browser-reporter')({
                    disabled: isProduction,
                  }),
                ],
              },
            },
          },
        ],
      },
      //global css
      {
        test: /^((?!\.local).)*css$/,
        use: [
          isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
          {
            loader: 'css-loader',
            options: {
              modules: false,
              sourceMap: !isProduction,
              importLoaders: 1,
            },
          },
        ],
      },
      // static assets
      {
        test: /\.html$/,
        use: 'html-loader',
      },
      {
        test: /\.(a?png|svg)$/,
        type: 'asset',
        parser: { dataUrlCondition: { maxSize: 20000 } },
        generator: { filename: 'images/[hash]-[name][ext]' },
      },
      {
        test: /\.(jpe?g|gif|bmp|mp3|mp4|ogg|wav|eot|ttf|woff|woff2)$/,
        type: 'asset/resource',
      },
    ],
  },
  optimization: {
    splitChunks: {
      cacheGroups: {
        commons: {
          chunks: 'initial',
          minChunks: 2,
        },
        vendors: {
          test: /[\\/]node_modules[\\/]/,
          chunks: 'all',
          priority: -10,
        },
      },
    },
    runtimeChunk: true,
  },
  plugins: [
    new Dotenv(),
    new webpack.EnvironmentPlugin({
      NODE_ENV: isProduction ? 'production' : 'development', // unless process.env.NODE_ENV is defined
      DEBUG: false,
      API_URL: process.env.API_URL || '',
      WP_HELP_EMAIL: 'info@acklenavenue.com',
    }),
    new MiniCssExtractPlugin({
      filename: '[contenthash].css',
    }),
    new HtmlWebpackPlugin({
      inject: true,
      hash: true,
      template: 'assets/index.ejs',
      LOGGLY_TOKEN: process.env.LOGGLY_TOKEN,
      TITLE: process.env.TITLE || 'Welcome',
      API_URL: process.env.API_URL,
      WP_HELP_EMAIL: process.env.WP_HELP_EMAIL,
    }),
  ],
  devServer: {
    static: sourcePath,
    hot: true,
    historyApiFallback: {
      disableDotRule: true,
    },
    client: { logging: 'warn' },
  },
  stats: 'minimal',
  // https://webpack.js.org/configuration/devtool/
  devtool: isProduction ? 'hidden-source-map' : 'inline-source-map',
};
