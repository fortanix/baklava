/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { notify } from '../ToastProvider/ToastProvider.tsx';
import { Button } from '../../actions/Button/Button.tsx';
import { InputSearch } from '../../forms/controls/Input/InputSearch.tsx';

import {
  type ItemKey,
  type SelectedState,
  type MenuMultiProviderRef,
  MenuMultiProvider,
} from './MenuMultiProvider.tsx';


type MenuMultiProviderArgs = React.ComponentProps<typeof MenuMultiProvider>;
type Story = StoryObj<MenuMultiProviderArgs>;

// Sample options
const fruits = {
  'item-apple': 'Apple',
  'item-apricot': 'Apricot',
  'item-blueberry': 'Blueberry',
  'item-cherry': 'Cherry',
  'item-durian': 'Durian',
  'item-jackfruit': 'Jackfruit',
  'item-melon': 'Melon',
  'item-mango': 'Mango',
  'item-mangosteen': 'Mangosteen',
  'item-orange': 'Orange',
  'item-peach': 'Peach',
  'item-pineapple': 'Pineapple',
  'item-razzberry': 'Razzberry',
  'item-strawberry': 'Strawberry',
};
type FruitKey = keyof typeof fruits;
const formatFruitLabel = (itemKey: ItemKey): string => fruits[itemKey as FruitKey] ?? 'UNKNOWN';

export default {
  component: MenuMultiProvider,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
  },
  args: {
    label: 'Test menu provider',
    children: ({ props, selectedOptions }) => {
      const selectedLabels = Array.from(selectedOptions).map(key => formatFruitLabel(key)).join(', ');
      return (
        <Button kind="primary" {...props()}
          label={selectedOptions.size > 0 ? `Selected: ${selectedLabels}` : 'Open dropdown'}
        />
      );
    },
    items: (
      <>
        {Object.keys(fruits).map(fruitKey =>
          <MenuMultiProvider.Option key={fruitKey} itemKey={fruitKey} label={formatFruitLabel(fruitKey)}/>
        )}
      </>
    ),
    onSelectedChange: selectedOption => { console.log('Selected:', selectedOption); },
  },
  render: (args) => <MenuMultiProvider {...args}/>,
} satisfies Meta<MenuMultiProviderArgs>;


export const MenuMultiProviderStandard: Story = {};

/** When using up/down arrow keys, focus should not change in the empty case (since there is focusable element). */
export const MenuMultiProviderEmpty: Story = {
  args: {
    defaultSelected: new Set(),
    items: null,
  },
};

export const MenuMultiProviderWithDefaultSelected: Story = {
  args: {
    defaultSelected: new Set(['item-blueberry', 'item-cherry', 'item-mango']),
  },
};
export const MenuMultiProviderWithDefaultOpen: Story = { args: { defaultOpen: true } };

export const MenuMultiProviderWithInput: Story = {
  args: {
    children: ({ props, selectedOptions }) => {
      return (
        <Button kind="primary" {...props()}>
          {selectedOptions.size > 0 ? `Selected: ${selectedOptions.size} options` : 'Open dropdown'}
        </Button>
      );
    },
    items: (
      <>
        <MenuMultiProvider.Segment sticky="start">
          <InputSearch/>
        </MenuMultiProvider.Segment>
        <MenuMultiProvider.Option itemKey="option-1" label="Option 1"/>
        <MenuMultiProvider.Option itemKey="option-2" label="Option 2"/>
      </>
    ),
  }
};

export const MenuMultiProviderWithPlacement: Story = {
  args: {
    placement: 'right',
    children: ({ props, selectedOptions }) => (
      <Button kind="primary" {...props()}>
        {selectedOptions.size > 0
          ? `Selected: ${selectedOptions.size}`
          : 'Open dropdown placed to the right'
        }
      </Button>
    ),
  },
};

export const MenuMultiProviderWithAction: Story = {
  args: {
    children: ({ props, selectedOptions }) => {
      return (
        <Button kind="primary" {...props()}>
          {selectedOptions.size > 0 ? `Selected: ${selectedOptions.size} options` : 'Open dropdown'}
        </Button>
      );
    },
    items: ({ close }) => (
      <>
        <MenuMultiProvider.Option itemKey="option-1" label="Option 1"/>
        <MenuMultiProvider.Option itemKey="option-2" label="Option 2"/>
        <MenuMultiProvider.Action itemKey="action-close" onPress={close} label="Close" icon="logout">
          Close
        </MenuMultiProvider.Action>
      </>
    ),
  },
};

export const MenuMultiProviderWithClickTrigger: Story = { args: { triggerAction: 'click' } };
export const MenuMultiProviderWithFocusTrigger: Story = { args: { triggerAction: 'focus' } };
export const MenuMultiProviderWithHoverTrigger: Story = { args: { triggerAction: 'hover' } };
export const MenuMultiProviderWithFocusInteractiveTrigger: Story = { args: { triggerAction: 'focus-interactive' } };


const MenuMultiProviderControlledC = (props: React.ComponentProps<typeof MenuMultiProvider>) => {
  const { defaultSelected, defaultOpen, ...propsRest } = props;
  const [open, setOpen] = React.useState<boolean>(defaultOpen ?? false);
  const [selectedOptions, setSelectedOptions] = React.useState<SelectedState>(defaultSelected ?? new Set());
  
  return (
    <>
      <p>Open: {open ? 'yes' : 'no'}</p>
      <p>Selected: {[...selectedOptions].map(itemKey => formatFruitLabel(itemKey)).join(', ') || '(none)'}</p>
      <MenuMultiProvider
        {...propsRest}
        selected={selectedOptions}
        onSelectedChange={({ selected }) => { setSelectedOptions(selected); }}
        open={open}
        onOpenChange={({ open }) => { setOpen(open); }}
      />
      <div>
        <Button label="Update selected"
          onPress={() => { setSelectedOptions(new Set(['item-razzberry', 'item-strawberry'])); }}
        />
      </div>
      <div><Button label="Update open" onPress={() => { setOpen(open => !open); }}/></div>
    </>
  );
};
export const MenuMultiProviderControlled: Story = {
  render: args => <MenuMultiProviderControlledC {...args}/>,
};
export const MenuMultiProviderControlledWithDefaultSelected: Story = {
  render: args => (
    <MenuMultiProviderControlledC
      {...args}
      defaultSelected={new Set([
        'item-blueberry',
        'item-cherry',
        'item-mango',
      ])}
    />
  ),
};
export const MenuMultiProviderControlledWithDefaultOpen: Story = {
  render: args => <MenuMultiProviderControlledC {...args} defaultOpen/>,
};


const MenuMultiProviderWithRefC = (props: React.ComponentProps<typeof MenuMultiProvider>) => {
  const ref = React.useRef<MenuMultiProviderRef>(null);
  
  const logState = async () => {
    // Add a timeout so we have time to open the menu first after clicking the button
    await new Promise(resolve => window.setTimeout(resolve, 1000));
    
    const state = ref.current;
    if (!state) { notify.info(`No ref`); return; }
    notify.info(`Open = ${state.open}, Selected = ${[...state.selected].join(', ') || '(none)'}`);
  };
  const openMenu = () => {
    ref.current?.requestOpenChange({ open: true, forced: false });
  };
  const updateSelected = () => {
    ref.current?.requestSelectedChange({ selected: new Set(['item-blueberry']), reason: 'programmatic' });
  };
  
  return (
    <>
      <p><Button label="Log state" onPress={logState}/></p>
      <MenuMultiProvider {...props} ref={ref}/>
      <p><Button label="Open menu" onPress={openMenu}/></p>
      <p><Button label="Select Blueberry" onPress={updateSelected}/></p>
    </>
  );
};
export const MenuMultiProviderWithRef: Story = {
  render: args => <MenuMultiProviderWithRefC {...args}/>,
};
