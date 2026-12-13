/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';
import { mergeProps } from '../../../util/reactUtil.ts';
import { classNames as cx, type ComponentProps } from '../../../util/componentUtil.ts';

import { Icon } from '../../../components/graphics/Icon/Icon.tsx';
import { Button } from '../../../components/actions/Button/Button.tsx';
import { MenuProvider } from '../../../components/overlays/MenuProvider/MenuProvider.tsx';

import cl from './UserMenu.module.scss';


export { cl as UserMenuClassNames };

export type UserMenuProps = Omit<ComponentProps<typeof Button>, 'label'> & {
  /** Whether this component should be unstyled. */
  unstyled?: undefined | boolean,
  
  /** The user's name */
  userName: string,
};
export const UserMenu = Object.assign(
  (props: UserMenuProps) => {
    const { unstyled = false, children, userName, ...propsRest } = props;
    
    const renderContent = () => {
      return (
        <>
          <Icon icon="user" className={cx(cl['bk-user-menu__user-icon'])}/>
          <span className={cx(cl['bk-user-menu__user-name'])}>{userName}</span>
          <Icon icon="caret-down" className={cx(cl['bk-user-menu__caret-icon'])}/>
        </>
      );
    };
    
    return (
      <MenuProvider
        label="User menu"
        placement="bottom-end"
        items={children}
        offset={12} // Compensate for header padding
      >
        {({ props }) =>
          <Button
            unstyled
            {...mergeProps(
              { className: cx('bk', { [cl['bk-user-menu']]: !unstyled }) },
              props(),
              propsRest,
            )}
          >
            {renderContent()}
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
    SegmentVirtual: MenuProvider.SegmentVirtual,
    Group: MenuProvider.Group,
    Footer: MenuProvider.Footer,
  },
);
