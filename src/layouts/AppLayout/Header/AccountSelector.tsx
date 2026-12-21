/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';
import { classNames as cx, type ComponentProps } from '../../../util/componentUtil.ts';

import { Icon } from '../../../components/graphics/Icon/Icon.tsx';
import { Button } from '../../../components/actions/Button/Button.tsx';
import type { MenuListIconProps } from '../../../components/actions/MenuList/MenuList.tsx';
import {
  type ItemKey,
  type SelectedState,
  MenuProvider,
} from '../../../components/overlays/MenuProvider/MenuProvider.tsx';

import cl from './AccountSelector.module.scss';


export { cl as AccountSelectorClassNames };


export type { ItemKey, SelectedState };

const DefaultIcon = () =>
  <Icon icon="account" className={cx(cl['bk-account-selector__icon'])} decoration={{ type: 'background-circle' }}/>;

type PropsOmit = 'label' | 'children' | 'selected' | 'onSelect' | 'wrap';
export type AccountSelectorProps = Omit<ComponentProps<typeof Button>, PropsOmit> & {
  /** Whether this component should be unstyled. */
  unstyled?: undefined | boolean,
  
  /** The accounts list to be shown in the dropdown menu. */
  accounts: React.ComponentProps<typeof MenuProvider>['items'],
  
  /** The selected account. To access the selected account, pass a render prop. */
  children: (selectedAccount: SelectedState) => React.ReactNode,
  
  /** The selected account. If given, this will be a controlled component. */
  selected?: undefined | React.ComponentProps<typeof MenuProvider>['selected'],
  
  /** A custom selected account image. If not provided, a default icon will be shown. */
  selectedIcon?: undefined | ((props: MenuListIconProps) => React.ReactNode),
  
  /** Callback which is called when the selected state changes. */
  onSelectedChange?: undefined | React.ComponentProps<typeof MenuProvider>['onSelectedChange'],
  
  /** Additional props to pass to the `MenuProvider`. Optional. */
  menuProviderProps?: undefined | Partial<React.ComponentProps<typeof MenuProvider>>,
};
export const AccountSelector = Object.assign(
  (props: AccountSelectorProps) => {
    const {
      unstyled = false,
      children,
      accounts,
      selected,
      onSelectedChange,
      selectedIcon,
      menuProviderProps = {},
      ...propsRest
    } = props;
    
    return (
      <MenuProvider
        menuSize="large"
        label="Account selector"
        placement="bottom-start"
        items={accounts}
        offset={12} // Compensate for header padding
        selected={selected}
        onSelectedChange={onSelectedChange}
        {...menuProviderProps}
      >
        {({ props, selectedOption }) =>
          <Button unstyled
            {...props({
              ...propsRest,
              className: cx('bk', { [cl['bk-account-selector']]: !unstyled }, propsRest.className),
            })}
          >
            {typeof selectedIcon !== 'undefined'
              ? selectedIcon({ className: cx(cl['bk-account-selector__icon']) })
              : <DefaultIcon/>
            }
            <span className={cx(cl['bk-account-selector__label'])}>{children(selectedOption ?? null)}</span>
            <Icon icon="caret-down" className={cx(cl['bk-account-selector__caret'])}/>
          </Button>
        }
      </MenuProvider>
    );
  },
  {
    Option: MenuProvider.Option,
    Static: MenuProvider.Static,
    Action: MenuProvider.Action,
    Link: MenuProvider.Link,
    Segment: MenuProvider.Segment,
    Group: MenuProvider.Group,
    Footer: MenuProvider.Footer,
  },
);
