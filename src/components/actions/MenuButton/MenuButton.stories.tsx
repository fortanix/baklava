/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';

import { loremIpsum } from '../../../util/storybook/LoremIpsum.tsx';
import { LayoutDecorator } from '../../../util/storybook/LayoutDecorator.tsx';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { type MenuButtonIconProps, MenuButton } from './MenuButton.tsx';


const MenuButtonControlled = (props: React.ComponentProps<typeof MenuButton>) => {
  const [open, setOpen] = React.useState(props.menuOpen);
  return <MenuButton {...props} menuOpen={open} onPress={() => { setOpen(open => !open); }}/>;
};

type MenuButtonArgs = React.ComponentProps<typeof MenuButton>;
type Story = StoryObj<MenuButtonArgs>;

export default {
  component: MenuButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  argTypes: {},
  args: {
    label: 'Selected value',
  },
  render: (args) => <MenuButtonControlled {...args}/>,
} satisfies Meta<MenuButtonArgs>;


export const MenuButtonStandard: Story = {};
export const MenuButtonWithPlaceholder: Story = { args: { label: undefined, placeholder: 'Placeholder' } };
export const MenuButtonWithPlaceholderAndIcon: Story = {
  args: {
    label: undefined,
    placeholder: 'Placeholder',
    icon: 'bell',
  },
};

export const MenuButtonOpen: Story = { args: { menuOpen: true } };

export const MenuButtonHover: Story = { args: { className: 'pseudo-hover' } };
export const MenuButtonFocused: Story = { args: { className: 'pseudo-focus-visible' } };

export const MenuButtonDisabled: Story = { args: { disabled: true } };
export const MenuButtonNonactive: Story = { args: { nonactive: true } };
export const MenuButtonNonactiveFocused: Story = { args: { nonactive: true, className: 'pseudo-focus-visible' } };

export const MenuButtonWithIcon: Story = { args: { icon: 'bell' } };
const CustomIcon = (props: MenuButtonIconProps) => '🍕';
export const MenuButtonWithCustomIcon: Story = { args: { Icon: CustomIcon } };

export const MenuButtonWithSpace: Story = {
  decorators: [Story => <LayoutDecorator size="small"><Story/></LayoutDecorator>],
  args: { label: 'There should be spacing between:' },
 };
export const MenuButtonWithOverflow: Story = {
  decorators: [Story => <LayoutDecorator size="small"><Story/></LayoutDecorator>],
  args: { label: `The caret should still be visible despite overflow – ${loremIpsum()}` },
};
export const MenuButtonWithOverflowAndIcon: Story = {
  decorators: [Story => <LayoutDecorator size="small"><Story/></LayoutDecorator>],
  args: { icon: 'bell', label: loremIpsum() },
};
