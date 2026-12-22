/** Private bridge between a checkbox and its nearest checkbox group. */
export const checkboxGroupState = Symbol('checkboxGroupState');
export const checkboxChanged = Symbol('checkboxChanged');
export const checkboxDisabled = Symbol('checkboxDisabled');

export interface CheckboxGroupState {
  disabled: boolean;
  invalid: boolean;
  name: string;
}

export interface CheckboxGroupLink {
  [checkboxChanged](): void;
}
