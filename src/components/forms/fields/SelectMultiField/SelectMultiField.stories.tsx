/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';

import { Form } from '../../context/Form/Form.tsx';

import { type ItemKey, SelectMultiField } from './SelectMultiField.tsx';


type SelectMultiFieldArgs = React.ComponentProps<typeof SelectMultiField>;
type Story = StoryObj<SelectMultiFieldArgs>;

// Sample options
const fruits = {
  apple: 'Apple',
  apricot: 'Apricot',
  blueberry: 'Blueberry',
  cherry: 'Cherry',
  durian: 'Durian',
  jackfruit: 'Jackfruit',
  melon: 'Melon',
  mango: 'Mango',
  mangosteen: 'Mangosteen',
  orange: 'Orange',
  peach: 'Peach',
  pineapple: 'Pineapple',
  razzberry: 'Razzberry',
  strawberry: 'Strawberry',
};
type FruitKey = keyof typeof fruits;
const formatFruitLabel = (itemKey: ItemKey): string => fruits[itemKey as FruitKey] ?? 'UNKNOWN';


export default {
  component: SelectMultiField,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
  },
  args: {
    label: 'Title',
    formatItemLabel: formatFruitLabel,
    options: (
      <>
        {Object.entries(fruits).map(([fruitKey, fruitName]) =>
          <SelectMultiField.Option key={fruitKey} itemKey={fruitKey} label={fruitName}/>
        )}
      </>
    ),
  },
  decorators: [
    Story => <Form><Story/></Form>,
  ],
  render: (args) => <SelectMultiField {...args}/>,
} satisfies Meta<SelectMultiFieldArgs>;

export const Standard: Story = {};

export const Optional: Story = {
  args: {
    labelOptional: true,
  },
};

export const Tooltip: Story = {
  args: {
    labelTooltip: 'This is a tooltip',
  },
};

export const OptionalAndTooltip: Story = {
  args: {
    labelOptional: true,
    labelTooltip: 'This is a tooltip for an optional field',
  },
};

export const Description: Story = {
  args: {
    description: 'This is a description',
  },
};
