/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';
import { mergeProps } from '../../../../util/reactUtil.ts';
import { classNames as cx, type ComponentProps } from '../../../../util/componentUtil.ts';

import { Input as InputDefault } from '../Input/Input.tsx';
import {
  type ItemKey,
  type SelectedState,
  type SelectedStateProps,
  ListBoxProvider,
} from '../../../overlays/ListBoxProvider/ListBoxProvider.tsx';

import cl from './Select.module.scss';


export { cl as SelectClassNames };

export type { ItemKey, SelectedState };
export type SelectInputProps = ComponentProps<typeof InputDefault>;

const noop = () => {};


export type SelectProps =
  Omit<SelectInputProps, 'value' | 'defaultValue' | 'onChange' | 'onSelect'>
  & SelectedStateProps
  & {
    /** Whether this component should be unstyled. */
    unstyled?: undefined | boolean,
    
    /** A human-readable name for the select. */
    label: string,
    
    /** Render the currently selected option as a string label. If `null`, uses the placeholder instead. */
    formatSelected: (selectedOptions: SelectedState) => null | string,
    
    /** @deprecated Use `formatSelected` instead. */
    formatItemLabel?: undefined | ((selectedOption: ItemKey) => string),
    
    /** The options list to be shown in the dropdown menu. */
    options: React.ComponentProps<typeof ListBoxProvider>['items'],
    
    /** Additional props to be passed to the `ListBoxProvider`. */
    dropdownProps?: undefined | Partial<React.ComponentProps<typeof ListBoxProvider>>,
    
    /** A custom `Input` component. */
    Input?: undefined | React.ComponentType<SelectInputProps> & {
      Action?: undefined | React.ComponentType<ComponentProps<typeof InputDefault.Action>>,
    },
  };
/**
 * A `Select` is a combobox with a button as anchor (displaying the currently selected item), and a single-select
 * listbox as popover from which the user can select an item.
 * 
 * References:
 * - [1] https://www.w3.org/WAI/ARIA/apg/patterns/combobox
*/
export const Select = Object.assign(
  (props: SelectProps) => {
    const {
      unstyled = false,
      label,
      formatSelected,
      formatItemLabel,
      options,
      Input = InputDefault,
      containerProps,
      inputProps,
      
      // Form association props
      form,
      name,
      
      // Dropdown props
      defaultSelected,
      selected,
      onSelectedChange,
      dropdownProps = {},
      
      // @ts-expect-error Exclude all the emitted props from `propsRest`
      value, defaultValue, onChange, onSelect,
      ...propsRest
    } = props;
    
    const InputAction = Input.Action ?? InputDefault.Action;
    
    // Note: make sure this is always a `string` not `undefined` (since that implies an uncontrolled input)
    const valueFromSelected = React.useCallback((selectedOption: SelectedState): string => {
      if (typeof formatSelected === 'function') {
        return formatSelected(selectedOption) ?? '';
      } else if (typeof formatItemLabel === 'function') {
        // Note: the old `formatItemLabel` doesn't take `null` as an option, we hardcode the empty string for this.
        return selectedOption !== null ? formatItemLabel(selectedOption) : '';
      } else {
        // Fallback: show the option key directly
        return selectedOption ?? '';
      }
    }, [formatSelected, formatItemLabel]);
    
    return (
      <ListBoxProvider
        label={label}
        items={options}
        keyboardInteractions="form-control"
        placement="bottom-start"
        offset={0} // Make the dropdown flush with the input element
        {...dropdownProps}
        form={form}
        name={name}
        selected={selected}
        defaultSelected={defaultSelected}
        onSelectedChange={onSelectedChange}
      >
        {({ props, open, requestOpen, selectedOption }) => {
          // @ts-ignore FIXME: `prefix` prop doesn't conform to `HTMLElement` type
          const { ref: anchorRef, ...propsAnchor } = props(mergeProps(
            {
              role: 'combobox',
              automaticResize: true,
              placeholder: 'Select an option',
              'aria-disabled': true,
              className: cx(cl['bk-select'], { [cl['bk-select--open']]: open }),
              actions: (
                <InputAction
                  // Note: the toggle button should be focusable, but not in tab sequence, according to:
                  // https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/combobox_role
                  tabIndex={-1}
                  icon="caret-down"
                  className={cx(cl['bk-select__arrow'])}
                  label={open ? 'Close dropdown' : 'Open dropdown'}
                  onPress={noop} // Do nothing, but let it bubble to the parent to handle open/close
                />
              ),
            },
            propsRest,
            {
              value: valueFromSelected(selectedOption),
              onChange: noop,
              // FIXME: ideally this would be a button, not a readonly input. We could introduce a `ButtonAsInput`?
              readOnly: true, // Make the input non-editable (but still focusable, unlike `disabled`)
            },
          ));
          
          return (
            <Input
              {...propsAnchor}
              inputProps={mergeProps(
                { className: cx(cl['bk-select__input']) },
                inputProps,
              )}
              containerProps={mergeProps(
                // Anchor the dropdown to the container, not the inner input
                { ref: anchorRef },
                containerProps,
              )}
            />
          );
        }}
      </ListBoxProvider>
    );
  },
  {
    Option: ListBoxProvider.Option,
    Static: ListBoxProvider.Static,
    Segment: ListBoxProvider.Segment,
    SegmentVirtual: ListBoxProvider.SegmentVirtual,
    Group: ListBoxProvider.Group,
    Footer: ListBoxProvider.Footer,
  },
);
