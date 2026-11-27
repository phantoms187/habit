/** Transform Vite `import.meta.env` for Jest (CJS). */
function transformImportMetaEnv() {
  return {
    name: "transform-import-meta-env",
    visitor: {
      MetaProperty(path) {
        const { node } = path;
        if (node.meta?.name !== "import" || node.property?.name !== "meta") {
          return;
        }
        const parent = path.parentPath;
        if (
          parent.isMemberExpression({ object: node }) &&
          parent.node.property?.name === "env"
        ) {
          parent.replaceWithSourceString("process.env");
        }
      }
    }
  };
}

module.exports = {
  presets: [
    ["@babel/preset-env", { targets: { node: "current" } }],
    ["@babel/preset-react", { runtime: "automatic" }]
  ],
  plugins: [transformImportMetaEnv]
};
