/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';
import { mergeProps } from '../../../../util/reactUtil.ts';
import { classNames as cx } from '../../../../util/componentUtil.ts';

import {
  type ItemKey,
  type SelectedState,
  type SelectedStateProps,
  ListBoxProvider,
} from '../../../overlays/ListBoxProvider/ListBoxProvider.tsx';
import { MenuButton } from '../../../actions/MenuButton/MenuButton.tsx';

import cl from './Select.module.scss';


export { cl as SelectClassNames };

export type { ItemKey, SelectedState };


export type SelectProps =
  Omit<React.ComponentProps<typeof MenuButton>, 'label' | 'onPress'>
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
      placeholder = 'Select an option',
      label,
      formatSelected,
      formatItemLabel,
      options,
      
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
    
    const valueFromSelected = React.useCallback((selectedOption: SelectedState): undefined | string => {
      if (typeof formatSelected === 'function') {
        return formatSelected(selectedOption) ?? undefined;
      } else if (typeof formatItemLabel === 'function') {
        // Note: the old `formatItemLabel` doesn't take `null` as an option, we hardcode the empty string for this.
        return selectedOption !== null ? formatItemLabel(selectedOption) : undefined;
      } else {
        // Fallback: show the option key directly
        return selectedOption ?? undefined;
      }
    }, [formatSelected, formatItemLabel]);
    
    return (
      <ListBoxProvider
        label={label}
        items={options}
        placement="bottom-start"
        offset={0} // Make the dropdown flush with the input element
        {...dropdownProps}
        form={form}
        name={name}
        selected={selected}
        defaultSelected={defaultSelected}
        onSelectedChange={onSelectedChange}
      >
        {({ props, open, selectedOption }) =>
          <MenuButton
            {...mergeProps(
              props({
                role: 'combobox',
                className: cx(cl['bk-select'], { [cl['bk-select--open']]: open }),
              }),
              propsRest,
            )}
            placeholder={placeholder}
            label={valueFromSelected(selectedOption)}
            menuOpen={open}
          />
        }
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
