/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';
import { mergeProps } from '../../../../util/reactUtil.ts';
import { classNames as cx } from '../../../../util/componentUtil.ts';

import { useStore } from 'zustand';
import {
  type ItemKey,
  type SelectedState,
  useListBoxMultiSelector,
  useListBoxMulti,
  useListBoxMultiItem,
} from '../../../util/collections/ListBoxMultiStore.ts';

import { MenuList } from '../../../actions/MenuList/MenuList.tsx';

import cl from './ListBoxMulti.module.scss';


/*
References:
- https://www.w3.org/WAI/ARIA/apg/patterns/listbox
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/listbox_role
- https://react-spectrum.adobe.com/react-spectrum/ListBox.html
- https://www.radix-ui.com/primitives/docs/components/select
*/

export { cl as ListBoxMultiClassNames };
export { type ItemKey, type SelectedState, useListBoxMultiItem, useListBoxMultiSelector };

export type SelectedChangeEvent<K extends ItemKey> = {
  selected: SelectedState<K>,
  reason?: undefined | 'programmatic' | 'user-request',
};

export type SelectedStateProps<K extends ItemKey> = {
  /** The currently selected options. If `undefined`, this component will be considered uncontrolled. */
  selected?: undefined | SelectedState<K>,
  /** The default options to select. Only relevant for uncontrolled usage (i.e. `selected` is `undefined`). */
  defaultSelected?: undefined | SelectedState<K>,
  /** Event handler to be called when the selected options state changes. */
  onSelectedChange?: undefined | ((event: SelectedChangeEvent<K>) => void),
};


//
// ListBoxMultiRef
//

export interface ListBoxMultiRef extends HTMLDivElement {
  _bkFocusFirst: () => void,
  _bkFocusLast: () => void,
  // TODO:
  //_bkSelectNone: () => void,
  //_bkSelectAll: () => void,
};


//
// Option item
//

type ListBoxMultiOptionProps<K extends ItemKey> =
  Omit<React.ComponentProps<typeof MenuList.Option>, 'selectionMode'> & {
    /** A unique identifier for this option. */
    itemKey: K,
  };
/**
 * A list box option (can be selected by the user).
 */
export const ListBoxMultiOption = <K extends ItemKey = ItemKey>(props: ListBoxMultiOptionProps<K>) => {
  const { itemKey, ...propsRest } = props;
  const { selected, requestSelected, props: itemProps } = useListBoxMultiItem({ itemKey });
  return (
    <MenuList.Option
      {...mergeProps(
        itemProps,
        { selected, onRequestSelected: requestSelected },
        propsRest,
        { className: cx({ [cl['bk-list-box-multi__item']]: !propsRest.unstyled }) },
      )}
      selectionMode="multiple"
    />
  );
};


//
// List box
//

type HiddenSelectedStateProps = Omit<React.ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange'>;
/** Hidden input, so that this component can be connected to a <form> element. */
const HiddenSelectedState = <K extends ItemKey>({ ref, name, form, ...inputProps }: HiddenSelectedStateProps) => {
  const selectedItemKeys = useListBoxMultiSelector<K>(s => s.selectedItemKeys);
  
  if (selectedItemKeys.size === 0) {
    // When there is no selected item, we will still render the input (so that we can get the `input.form`
    // association), but we will leave the `name` blank. This way, form submit handlers can distinguish between
    // "no selected" and "selected an item with key = empty string".
    return (
      <input
        ref={ref}
        name={undefined}
        form={form}
        type="hidden"
        {...inputProps}
        value=""
        defaultValue={undefined}
        onChange={undefined}
      />
    );
  }
  
  return Array.from(selectedItemKeys).map((itemKey, index) =>
    <input
      // Pass the `ref` to the first available input (this is used to get the associated form element)
      ref={index === 0 ? ref : undefined}
      key={itemKey}
      name={`${name}[]`}
      form={form}
      type="hidden"
      {...inputProps}
      value={itemKey}
      defaultValue={undefined}
      onChange={undefined}
    />
  );
};


type PropsOmit = 'ref' | keyof SelectedStateProps;
export type ListBoxMultiProps<K extends ItemKey = ItemKey> =
  Omit<React.ComponentProps<typeof MenuList>, PropsOmit>
  & SelectedStateProps & {
    /** A React ref to pass to the list box element. */
    ref?: undefined | React.Ref<ListBoxMultiRef>,
    
    /** The machine readable name of the list box control, used as part of `<form>` submission. */
    name?: undefined | string,
    
    /** The ID of the `<form>` element to associate this list box with. Optional. */
    form?: undefined | string,
    
    /** Any additional props to apply to the internal `<input type="hidden"/>`. */
    inputProps?: undefined | HiddenSelectedStateProps,
    
    /** Render the given item key as a string label. If not given, will use the item element's text value. */
    formatItemLabel?: undefined | ((itemKey: K) => undefined | string),
    
    /** Legacy alias for `onSelectedChange`, for backwards compatbility. @deprecated */
    onSelect?: undefined | ((selected: SelectedState) => void),
    
    /** Legacy alias for `status="loading"`, for backwards compatbility. @deprecated */
    isLoading?: undefined | boolean,
  };
/**
 * A multiple-select list box. Presents a (linear) list of options, out of which the user can select zero or more. Can
 * be associated with a form through the `name` prop. Each option that is selected will appear in the form data under
 * the name `${name}[]`, and with the value equal to the item key of the selected option.
 */
export const ListBoxMulti = Object.assign(
  (props: ListBoxMultiProps) => {
    const {
      ref,
      children,
      unstyled,
      status,
      empty,
      selected,
      defaultSelected,
      onSelectedChange,
      name,
      form,
      inputProps,
      formatItemLabel,
      onSelect,
      isLoading,
      ...propsRest
    } = props;
    
    /*
    Set up the list box store.
    
    NOTE: try to avoid the use of `useStore` or other hooks that would cause a re-render when the store is updated.
    This would cause all items in the list to re-render unnecessarily. Instead, you can:
      - Separate logic out to a separate component (like we did for `HiddenSelectedState`).
      - Use `listBox.store.subscribe` for side effects.
    */
      const onSelectedStateChange = React.useCallback((selected: SelectedState) => {
      if (typeof onSelectedChange === 'function') {
        onSelectedChange({ selected });
      } else if (typeof onSelect === 'function') {
        onSelect(selected);
      }
    }, [onSelectedChange, onSelect]);
    const { store, ...listBoxStore } = useListBoxMulti<React.ComponentRef<typeof MenuList>>({
      state: selected,
      defaultState: defaultSelected,
      defaultStateFallback: new Set(),
      onStateChange: onSelectedStateChange,
    });
    const collEmpty = useStore(store, state => state.collectionIsEmpty()); // Re-render is considered acceptable here
    const isEmpty = typeof empty === 'boolean' ? empty : collEmpty;
    
    const listBoxRef = React.useRef<React.ComponentRef<typeof MenuList>>(null);
    const collectionFocusItemAt = useStore(store, state => state.collectionFocusItemAt);
    // Note: needs the explicit generics since `Ref<T>` has some special handling of `null` that messes with inference
    React.useImperativeHandle<null | ListBoxMultiRef, null | ListBoxMultiRef>(ref, () => {
      const listBoxElement = listBoxRef.current;
      if (!listBoxElement) { return null; }
      
      return Object.assign(listBoxElement, {
        _bkFocusFirst: () => { collectionFocusItemAt('first'); },
        _bkFocusLast: () => { collectionFocusItemAt('last'); },
      });
    }, [collectionFocusItemAt]);
    
    /* formatItemKeys
    React.useEffect(() => {
      return store.subscribe((state, prevState) => {
        if (state.selectedItem !== prevState.selectedItem && state.selectedItem !== null) {
          const itemKeys = state.selectedItem;
          const label: string = formatItemLabel?.(itemKeys)
            ?? state._internalItemsRegistry.get(itemKeys)?.itemRef.current?.textContent
            ?? itemKeys;
          const selectedItem: null | ItemDetails = state.selectedItem === null ? null : {
            itemKeys,
            label,
          };
          
          onSelect?.(itemKeys, selectedItem);
        }
      });
    }, [store, onSelect, formatItemLabel]);
    */
    
    // Delegate 'Enter' key to the hidden input for form submissions
    const hiddenInputRef = React.useRef<React.ComponentRef<typeof HiddenSelectedState>>(null);
    const handleKeyDown = React.useCallback((event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        const form = hiddenInputRef.current?.form;
        if (form) {
          // Submit the form (after a timeout to allow the `<input>` to be updated in response to the Enter key event)
          window.setTimeout(form.requestSubmit.bind(form), 0);
        }
      }
    }, []);
    
    return (
      <listBoxStore.Provider value={listBoxStore.context}>
        <MenuList
          role="listbox"
          aria-multiselectable="true"
          unstyled={unstyled}
          placeholderEmpty="No options available"
          {...mergeProps(
            { ref: listBoxRef },
            listBoxStore.props,
            {
              status: status ?? (typeof isLoading !== 'undefined' ? (isLoading ? 'loading' : 'ready') : undefined),
              onKeyDown: handleKeyDown,
              className: cx({ [cl['bk-list-box-multi']]: !unstyled }),
            },
            propsRest,
          )}
          empty={isEmpty}
        >
          {typeof name === 'string' &&
            <HiddenSelectedState ref={hiddenInputRef} form={form} name={name} {...inputProps}/>
          }
          {children}
        </MenuList>
      </listBoxStore.Provider>
    );
  },
  {
    Segment: MenuList.Segment,
    SegmentVirtual: MenuList.SegmentVirtual,
    Footer: MenuList.Footer,
    Group: MenuList.Group,
    Static: MenuList.Static,
    Option: ListBoxMultiOption,
  },
);
