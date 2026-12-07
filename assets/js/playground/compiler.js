// TypeScript 仅移除类型标注，不执行类型检查或打包外部模块。
async function compileScript(code, mode) {
  if (mode !== 'typescript') return code;
  const babel = await import('@babel/standalone');
  const output = babel.transform(code, {
    filename: 'script.ts', sourceType: 'script',
    presets: ['typescript'], comments: true
  });
  return output.code;
}

async function formatCode(code, file, mode) {
  const [prettier, estree] = await Promise.all([import('prettier/standalone'), import('prettier/plugins/estree')]);
  let plugin, parser;
  if (file === 'html') { plugin = await import('prettier/plugins/html'); parser = 'html'; }
  else if (file === 'css') { plugin = await import('prettier/plugins/postcss'); parser = 'css'; }
  else if (mode === 'typescript') { plugin = await import('prettier/plugins/typescript'); parser = 'typescript'; }
  else { plugin = await import('prettier/plugins/babel'); parser = 'babel'; }
  return prettier.format(code, { parser, plugins: [plugin, estree], semi: true, singleQuote: false });
}
export { compileScript, formatCode };
