/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { classNames as cx, type ComponentProps } from '../../../../util/componentUtil.ts';
import * as React from 'react';

import { Icon } from '../../../graphics/Icon/Icon.tsx';
import { TooltipProvider } from '../../../overlays/Tooltip/TooltipProvider.tsx';
import { useFormContext } from '../../context/Form/Form.tsx';
import { Select } from '../../controls/Select/Select.tsx';
import {
  type ItemKey,
  type ItemDetails,
  MenuProvider,
} from '../../../overlays/MenuProvider/MenuProvider.tsx';

import cl from './SelectField.module.scss';


export { cl as SelectFieldClassNames };

export type { ItemKey, ItemDetails };
type SelectFieldInputProps = React.ComponentProps<typeof Select>;

export type SelectFieldProps = SelectFieldInputProps & {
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
export const SelectField = Object.assign((props: SelectFieldProps) => {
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
  
  const controlId = `select-field-${React.useId()}`;
  const formContext = useFormContext();
  
  return (
    <div
      {...containerProps}
      className={cx(
        'bk',
        { [cl['bk-select-field']]: !unstyled },
        containerProps.className,
      )}
    >
      {label &&
        <label
          {...labelProps}
          htmlFor={controlId}
          className={cx(cl['bk-select-field__label'], labelProps.className)}
        >
          {label}
          {labelTooltip &&
            <TooltipProvider tooltip={labelTooltip}>
              <Icon icon="info" className={cl['bk-select-field__label__icon']}/>
            </TooltipProvider>
          }
          {labelOptional &&
            <small className={cl['bk-select-field__label__optional']}>(Optional)</small>
          }
        </label>
      }
      <Select
        form={formContext.formId}
        {...selectProps}
        label={label}
        id={controlId}
        className={cx(cl['bk-select-field__control'], selectProps.className)}
      />
      {description &&
        <div className={cx('bk-prose', cl['bk-select-field__description'])}>{description}</div>
      }
    </div>
  );
}, {
  Static: MenuProvider.Static,
  Option: MenuProvider.Option,
  Header: MenuProvider.Header,
  Action: MenuProvider.Action,
  FooterActions: MenuProvider.FooterActions,
});
