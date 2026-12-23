/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { classNames as cx, type ComponentProps } from '../../../../util/componentUtil.ts';
import * as React from 'react';

import { Icon } from '../../../graphics/Icon/Icon.tsx';
import { TooltipProvider } from '../../../overlays/Tooltip/TooltipProvider.tsx';
import { useFormContext } from '../../context/Form/Form.tsx';
import { SelectMulti } from '../../controls/SelectMulti/SelectMulti.tsx';
import {
  type ItemKey,
  type ItemDetails,
  MenuMultiProvider,
} from '../../../overlays/MenuMultiProvider/MenuMultiProvider.tsx';

import cl from './SelectMultiField.module.scss';


export { cl as SelectMultiFieldClassNames };

export type { ItemKey, ItemDetails };
type SelectMultiFieldInputProps = React.ComponentProps<typeof SelectMulti>;

export type SelectMultiFieldProps = SelectMultiFieldInputProps & {
  /** Whether this component should be unstyled. */
  unstyled?: undefined | boolean,
  
  /** Label for the select. */
  label?: undefined | React.ReactNode,
  
  /** Props for the `<label>` element, if `label` is defined. */
  labelProps?: undefined | ComponentProps<'label'>,
  
  /** An optional tooltip to be displayed on an info icon next to the label. */
  labelTooltip?: undefined | string,
  
  /** Whether to display the optional observation on the label. */
  labelOptional?: undefined | boolean,
  
  /** Additional optional supporting text to be displayed under the select. */
  description?: undefined | string,
  
  /** Props for the container element. */
  containerProps?: undefined | ComponentProps<'div'>,
};
/**
 * Select field.
 */
export const SelectMultiField = Object.assign((props: SelectMultiFieldProps) => {
  const {
    unstyled = false,
    label,
    labelTooltip,
    labelOptional,
    labelProps = {},
    description,
    containerProps = {},
    ...selectProps
  } = props;
  
  const controlId = `select-field-multi-${React.useId()}`;
  const formContext = useFormContext();
  
  return (
    <div
      {...containerProps}
      className={cx(
        'bk',
        { [cl['bk-select-multi-field']]: !unstyled },
        containerProps.className,
      )}
    >
      {label &&
        <label
          {...labelProps}
          htmlFor={controlId}
          className={cx(cl['bk-select-multi-field__label'], labelProps.className)}
        >
          {label}
          {labelTooltip &&
            <TooltipProvider tooltip={labelTooltip}>
              <Icon icon="info" className={cl['bk-select-multi-field__label__icon']}/>
            </TooltipProvider>
          }
          {labelOptional &&
            <small className={cl['bk-select-multi-field__label__optional']}>(Optional)</small>
          }
        </label>
      }
      <SelectMulti
        form={formContext.formId}
        {...selectProps}
        label={label}
        id={controlId}
        className={cx(cl['bk-select-multi-field__control'], selectProps.className)}
      />
      {description &&
        <div className={cx('bk-prose', cl['bk-select-multi-field__description'])}>{description}</div>
      }
    </div>
  );
}, {
  Static: MenuMultiProvider.Static,
  Option: MenuMultiProvider.Option,
  Header: MenuMultiProvider.Header,
  Action: MenuMultiProvider.Action,
  FooterActions: MenuMultiProvider.FooterActions,
});
