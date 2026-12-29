const path = require("node:path");

// Compile the render function for Node. GitHub Pages receives only static files.
module.exports = {
  target: "node",
  entry: "./src/components/CV.tsx",
  externals: { react: "commonjs react" },
  output: {
    path: path.resolve(__dirname, "node_modules/.cache/cv"),
    filename: "render.cjs",
    library: { type: "commonjs2" },
  },
  module: { rules: [{ test: /\.tsx?$/, use: "babel-loader", exclude: /node_modules/ }] },
  resolve: { extensions: [".tsx", ".ts", ".js"] },
};
