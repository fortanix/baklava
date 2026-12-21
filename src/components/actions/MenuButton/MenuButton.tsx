/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { classNames as cx, type ComponentProps } from '../../../util/componentUtil.ts';

import { Icon } from '../../graphics/Icon/Icon.tsx';
import { type ButtonIconProps, Button } from '../Button/Button.tsx';

import cl from './MenuButton.module.scss';


export { cl as MenuButtonClassNames };
export type { ButtonIconProps as MenuButtonIconProps };

export type MenuButtonProps = ComponentProps<typeof Button> & {
  /** Whether the current menu state is open. Default: `false`. */
  menuOpen?: undefined | boolean,
  
  /** A placeholder label to show if no option is selected. Default: `"Select an option"`. */
  placeholder?: undefined | string,
};
/**
 * A button serving as invoker for a dropdown menu.
 */
export const MenuButton = (props: MenuButtonProps) => {
  const { menuOpen = false, placeholder, ...propsRest } = props;
  const showPlaceholder = !propsRest.children && !propsRest.label && typeof placeholder === 'string';
  return (
    <Button
      variant="basic"
      wrap={false}
      suffix={
        <Icon
          icon="caret-down"
          className={cx(cl['bk-menu-button__caret'])}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        />
      }
      {...propsRest}
      className={cx(
        'bk',
        cl['bk-menu-button'],
        { [cl['bk-menu-button--open']]: menuOpen },
        { [cl['bk-menu-button--placeholder']]: showPlaceholder },
        propsRest.className,
      )}
      labelClassName={cx(cl['bk-menu-button__label'], propsRest.labelClassName)}
      suffixClassName={cx(cl['bk-menu-button__suffix'], propsRest.suffixClassName)}
      label={showPlaceholder ? placeholder : propsRest.label}
    />
  );
};
