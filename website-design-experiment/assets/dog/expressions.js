/** Fixed role-expression IDs. No tracking, API calls or user emotion inference. */
export const DOG_EXPRESSION_VERSION = 'v1';
export const DEFAULT_DOG_EXPRESSION = 'dog_001';
const labels = ['默认／开心', '眨眼', '大笑', '惊讶', '疑惑', '得意', '难过', '生气', '睡觉'];
export const DOG_EXPRESSIONS = Object.freeze(Object.fromEntries(labels.map((label, index) => {
  const id = `dog_${String(index + 1).padStart(3, '0')}`;
  return [id, Object.freeze({expression_id: id, label, version: DOG_EXPRESSION_VERSION,
    src: new URL(`./expressions/v1/${id}.png`, import.meta.url).href})];
})));
export function getDogExpression(id) {
  return Object.hasOwn(DOG_EXPRESSIONS, id) ? DOG_EXPRESSIONS[id] : DOG_EXPRESSIONS[DEFAULT_DOG_EXPRESSION];
}
const revisions = new WeakMap();
/** Preload before changing an <img>. Failed loads preserve the existing display.
 * Returns saved display state, not a backend acknowledgement. No automatic event submission.
 */
export async function setDogExpression(image, id) {
  const revision = (revisions.get(image) ?? 0) + 1;
  revisions.set(image, revision);
  const requested = getDogExpression(id);
  const fallback = DOG_EXPRESSIONS[DEFAULT_DOG_EXPRESSION];
  const choices = requested === fallback ? [requested] : [requested, fallback];
  for (const expression of choices) {
    const loaded = await new Promise(resolve => {
      const probe = new Image();
      probe.onload = () => resolve(true);
      probe.onerror = () => resolve(false);
      probe.src = expression.src;
    });
    if (revisions.get(image) !== revision) return {displayed: false, reason: 'superseded'};
    if (loaded) {
      image.src = expression.src;
      image.alt = `小狗：${expression.label}`;
      image.dataset.expressionId = expression.expression_id;
      return {displayed: true, expression_id: expression.expression_id};
    }
  }
  return {displayed: false, reason: 'asset-unavailable'};
}
