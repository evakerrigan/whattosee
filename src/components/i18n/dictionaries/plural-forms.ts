/**
 * Формы множественного числа для одной строки. Набор форм зависит от языка
 * (в английском — one/other, в русском — one/few/many), поэтому обязательна
 * только `other`: она же служит запасным вариантом.
 */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

/**
 * Помечает значение словаря как набор форм, а не как обычную строку.
 * Благодаря явному типу возврата словари разных языков могут описывать
 * разные наборы форм.
 */
export const plural = (forms: PluralForms): PluralForms => forms;
