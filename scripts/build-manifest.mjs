// Last step of `npm run build`: writes dist/custom-elements.json, a Custom Elements Manifest
// (https://github.com/webcomponents/custom-elements-manifest) that IDEs, framework tooling and
// linters read to learn each element's attributes, properties, slots, parts and events.
//
// Nothing is described twice. The TypeScript compiler reads the source:
// - attributes and properties come from the prop schema passed to `KpziElement({ props })`
//   (`bool()`, `str(fallback)`, `num(fallback)`, `oneOf(options, fallback)`) and the JSDoc on each schema key;
// - the tag name comes from `KPZI_<NAME>_TAG` in the component's index.ts;
// - the class description, slots, CSS parts and events come from the class JSDoc
//   (`@slot`, `@csspart`, `@fires`).
// Each element is listed under the package module that registers it (dist/<name>.js, the
// `@kpzi/design-system/<name>` export).
import { existsSync, globSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import ts from 'typescript';

const fail = (message) => {
  console.error(`build-manifest: ${message}`);
  process.exit(1);
};

const files = globSync('src/components/*/kpzi-*.ts').filter(
  (file) => !/\.(css|object|test)\.ts$/.test(file),
);
const program = ts.createProgram(files, {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  noEmit: true,
});
const checker = program.getTypeChecker();

/** A JSDoc comment (string or node list) as plain text. */
const text = (comment) =>
  (typeof comment === 'string' ? comment : (ts.getTextOfJSDocComment(comment) ?? '')).trim();

/** The documentation comment of a declaration, without its tags. */
const docOf = (node) => {
  const symbol = node.name && checker.getSymbolAtLocation(node.name);
  return symbol ? ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim() : '';
};

/** Follows identifiers to the string literal they are initialised with. */
function stringValue(node) {
  if (!node) return undefined;
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node))
    return stringValue(node.expression);
  if (ts.isIdentifier(node)) {
    let symbol = checker.getSymbolAtLocation(node);
    if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    const declaration = symbol?.valueDeclaration;
    if (declaration && ts.isVariableDeclaration(declaration))
      return stringValue(declaration.initializer);
  }
  return undefined;
}

/** The object literal an identifier is initialised with. */
function objectLiteral(node) {
  if (ts.isObjectLiteralExpression(node)) return node;
  if (!ts.isIdentifier(node)) return undefined;
  const declaration = checker.getSymbolAtLocation(node)?.valueDeclaration;
  return declaration && ts.isVariableDeclaration(declaration) && declaration.initializer
    ? objectLiteral(declaration.initializer)
    : undefined;
}

const attributeName = (key) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** One schema entry as a manifest attribute and field. */
function describeProp(property) {
  const name = property.name.getText();
  const call = property.initializer;
  if (!ts.isCallExpression(call))
    fail(`prop "${name}" is not a bool(), str(), num() or oneOf() call`);
  const helper = call.expression.getText();
  const description = docOf(property);
  let type;
  let fallback;
  if (helper === 'bool' || helper === 'boolDefault') {
    type = 'boolean';
    fallback = helper === 'boolDefault' ? (call.arguments[0]?.getText() ?? 'false') : 'false';
  } else if (helper === 'str') {
    type = 'string';
    fallback = JSON.stringify(call.arguments[0] ? stringValue(call.arguments[0]) : '');
  } else if (helper === 'num') {
    const argument = call.arguments[0];
    const nullable = argument?.kind === ts.SyntaxKind.NullKeyword;
    type = nullable ? 'number | null' : 'number';
    fallback = nullable ? 'null' : (argument?.getText() ?? 'null');
  } else if (helper === 'oneOf') {
    const [defType] = checker.getTypeArguments(checker.getTypeAtLocation(call));
    const options = defType.isUnion() ? defType.types : [defType];
    if (!options.every((t) => t.isStringLiteral()))
      fail(`prop "${name}": oneOf() options must be string literals (declare them "as const")`);
    type = options.map((t) => `'${t.value}'`).join(' | ');
    const value = stringValue(call.arguments[1]);
    if (value === undefined) fail(`prop "${name}": cannot resolve the oneOf() fallback`);
    fallback = `'${value}'`;
  } else {
    fail(`prop "${name}" uses ${helper}(); add it to scripts/build-manifest.mjs`);
  }
  const attribute = attributeName(name);
  return {
    attribute: {
      name: attribute,
      fieldName: name,
      type: { text: type },
      default: fallback,
      description,
    },
    field: {
      kind: 'field',
      name,
      type: { text: type },
      default: fallback,
      description,
      attribute,
      reflects: true,
    },
  };
}

/** `@slot name - text`, `@csspart name - text`, `@fires name - text`. Default slot: `@slot - text`. */
function namedTags(node, tagName) {
  return ts
    .getJSDocTags(node)
    .filter((tag) => tag.tagName.text === tagName)
    .map((tag) => {
      const match = /^(\S*)\s*-\s*([\s\S]*)$/.exec(text(tag.comment));
      if (!match) fail(`@${tagName} "${text(tag.comment)}" must read "name - description"`);
      return { name: match[1], description: match[2].replace(/\s+/g, ' ').trim() };
    });
}

/** The `KPZI_<NAME>_TAG` constant declared in a source file, if any. */
function tagConstantIn(file, constant) {
  const source =
    program.getSourceFile(file) ??
    ts.createSourceFile(file, ts.sys.readFile(file) ?? '', ts.ScriptTarget.ES2022);
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const name = declaration.name.getText(source);
      if ((constant ? name === constant : /^KPZI_\w+_TAG$/.test(name)) && declaration.initializer)
        return stringValue(declaration.initializer) ?? declaration.initializer.text;
    }
  }
  return undefined;
}

/**
 * The tag name of the element defined in `file`: the constant named after the file
 * (`kpzi-radio-group.ts` -> `KPZI_RADIO_GROUP_TAG`) in any source file of the component folder,
 * so a folder can register several elements; otherwise the one `KPZI_<NAME>_TAG` in index.ts.
 */
function tagNameFor(file) {
  const directory = dirname(file);
  const constant = `${basename(file, '.ts').replaceAll('-', '_').toUpperCase()}_TAG`;
  for (const candidate of globSync(`${directory}/*.ts`)) {
    if (/\.(object|test|stories)\./.test(candidate)) continue;
    const tag = tagConstantIn(candidate, constant);
    if (tag) return tag;
  }
  const tag = tagConstantIn(`${directory}/index.ts`);
  if (tag) return tag;
  fail(`no ${constant} or KPZI_<NAME>_TAG constant in ${directory}`);
}

const modules = [];
for (const file of files) {
  const source = program.getSourceFile(file);
  for (const node of source.statements) {
    if (!ts.isClassDeclaration(node) || !node.name) continue;
    const base = node.heritageClauses?.[0]?.types[0]?.expression;
    if (!base || !ts.isCallExpression(base) || base.expression.getText() !== 'KpziElement')
      continue;

    const options = base.arguments[0];
    const propsProperty =
      options &&
      ts.isObjectLiteralExpression(options) &&
      options.properties.find((p) => p.name?.getText() === 'props');
    const schema =
      propsProperty &&
      objectLiteral(
        ts.isShorthandPropertyAssignment(propsProperty)
          ? propsProperty.name
          : propsProperty.initializer,
      );
    if (!schema) fail(`${node.name.text}: cannot find its prop schema object`);

    const props = schema.properties.filter(ts.isPropertyAssignment).map(describeProp);
    const directory = dirname(file);
    const name = basename(directory);
    const path = `dist/${name}.js`;
    if (!existsSync(path)) fail(`${path} does not exist; run the Vite build first`);
    const tagName = tagNameFor(file);
    const className = node.name.text;

    // Several elements registered by one entry (radio group and radio) share one module.
    let module = modules.find((m) => m.path === path);
    if (!module) {
      module = { kind: 'javascript-module', path, declarations: [], exports: [] };
      modules.push(module);
    }
    module.declarations.push({
      kind: 'class',
      name: className,
      tagName,
      customElement: true,
      description: docOf(node).replace(/\n{2,}/g, '\n\n'),
      attributes: props.map((p) => p.attribute),
      members: props.map((p) => p.field),
      slots: namedTags(node, 'slot'),
      cssParts: namedTags(node, 'csspart'),
      events: namedTags(node, 'fires'),
    });
    module.exports.push(
      { kind: 'js', name: className, declaration: { name: className, module: path } },
      {
        kind: 'custom-element-definition',
        name: tagName,
        declaration: { name: className, module: path },
      },
    );
  }
}

if (modules.length === 0) fail('found no KpziElement classes in src/components');
writeFileSync(
  'dist/custom-elements.json',
  `${JSON.stringify({ schemaVersion: '2.1.0', modules }, null, 2)}\n`,
);
console.log(
  `built dist/custom-elements.json: ${modules.flatMap((m) => m.declarations.map((d) => `<${d.tagName}>`)).join(', ')}`,
);
