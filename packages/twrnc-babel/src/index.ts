import type { PluginObj } from '@babel/core';
import * as t from '@babel/types';

const TWRNC_HANDLE_PROP = '__twrncHandle';
const TWRNC_CLASS_PROP = '__twrncClassString';

interface PluginState {
  filename?: string;
}

/**
 * Tags `style={tw\`...\`}` for Fabric ShadowTree registration via __twrnc.resolveStyleProp.
 */
export default function twrncBabelPlugin(): PluginObj<PluginState> {
  return {
    name: 'twrnc-babel',
    visitor: {
      JSXAttribute(path) {
        if (path.node.name.type !== 'JSXIdentifier' || path.node.name.name !== 'style') {
          return;
        }
        const value = path.node.value;
        if (!value || value.type !== 'JSXExpressionContainer') return;
        const expr = value.expression;

        let classString: string | null = null;
        let styleExpr = expr;

        if (
          expr.type === 'TaggedTemplateExpression' &&
          expr.tag.type === 'Identifier' &&
          expr.tag.name === 'tw'
        ) {
          classString = expr.quasi.quasis.map((q) => q.value.cooked ?? '').join('');
          styleExpr = expr;
        } else if (
          expr.type === 'CallExpression' &&
          expr.callee.type === 'MemberExpression' &&
          expr.callee.object.type === 'Identifier' &&
          expr.callee.object.name === 'tw' &&
          expr.callee.property.type === 'Identifier' &&
          expr.callee.property.name === 'style' &&
          expr.arguments[0]?.type === 'StringLiteral'
        ) {
          classString = expr.arguments[0].value;
          styleExpr = expr;
        }

        if (!classString) return;

        const parent = path.parentPath;
        if (!parent?.isJSXOpeningElement()) return;
        const opening = parent.node;

        const hasMarker = opening.attributes.some(
          (a) =>
            a.type === 'JSXAttribute' &&
            a.name.type === 'JSXIdentifier' &&
            a.name.name === TWRNC_CLASS_PROP,
        );
        if (hasMarker) return;

        opening.attributes.push(
          t.jsxAttribute(
            t.jsxIdentifier(TWRNC_CLASS_PROP),
            t.jsxExpressionContainer(t.stringLiteral(classString)),
          ),
        );

        path.node.value = t.jsxExpressionContainer(
          t.callExpression(
            t.memberExpression(t.identifier('__twrnc'), t.identifier('resolveStyleProp')),
            [styleExpr as t.Expression, t.stringLiteral(classString)],
          ),
        );
      },
    },
  };
}
