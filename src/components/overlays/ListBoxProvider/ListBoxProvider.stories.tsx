/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import type { Meta, StoryObj } from '@storybook/react-vite';

import * as React from 'react';

import { notify } from '../ToastProvider/ToastProvider.tsx';
import { Button } from '../../actions/Button/Button.tsx';
import { Input } from '../../forms/controls/Input/Input.tsx';
import { InputSearch } from '../../forms/controls/Input/InputSearch.tsx';

import { type ItemKey, type SelectedState, type ListBoxProviderRef, ListBoxProvider } from './ListBoxProvider.tsx';


type ListBoxProviderArgs = React.ComponentProps<typeof ListBoxProvider>;
type Story = StoryObj<ListBoxProviderArgs>;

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
  component: ListBoxProvider,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
  },
  args: {
    label: 'Test list box provider',
    children: ({ props, selectedOption }) => (
      <Button kind="primary" {...props()}>
        {selectedOption !== null ? `Selected: ${formatFruitLabel(selectedOption)}` : 'Open dropdown'}
      </Button>
    ),
    items: (
      <>
        {Object.entries(fruits).map(([fruitKey, fruitName]) =>
          <ListBoxProvider.Option key={fruitKey} itemKey={fruitKey} label={fruitName}/>
        )}
      </>
    ),
    onSelectedChange: selectedOption => { console.log('Selected:', selectedOption); },
  },
  render: (args) => <ListBoxProvider {...args}/>,
} satisfies Meta<ListBoxProviderArgs>;

export const ListBoxProviderStandard: Story = {};

/** When using up/down arrow keys, focus should not change in the empty case (since there is focusable element). */
export const ListBoxProviderEmpty: Story = {
  args: {
    defaultSelected: null,
    items: null,
  },
};

export const ListBoxProviderWithDefaultSelected: Story = { args: { defaultSelected: 'item-blueberry' } };
export const ListBoxProviderWithDefaultOpen: Story = { args: { defaultOpen: true } };

export const ListBoxProviderWithInput: Story = {
  args: {
    children: ({ props, selectedOption }) => (
      <Input {...props()}
        value={selectedOption !== null ? `Selected: ${formatFruitLabel(selectedOption)}` : 'Open dropdown'}
        onChange={() => {}}
      />
    ),
  },
};

const formatListBoxProviderWithInputItem = (itemKey: string) => itemKey.replace('option-', 'Option ');
export const ListBoxProviderWithInputItem: Story = {
  args: {
    children: ({ props, selectedOption }) => (
      <Button kind="primary" {...props()}>
        {selectedOption !== null ? `Selected: ${formatListBoxProviderWithInputItem(selectedOption)}` : 'Open dropdown'}
      </Button>
    ),
    items: (
      <>
        <ListBoxProvider.Segment sticky="start">
          <InputSearch/>
        </ListBoxProvider.Segment>
        <ListBoxProvider.Static><input type="file"/></ListBoxProvider.Static>
        <ListBoxProvider.Option itemKey="option-1" label="Option 1"/>
        <ListBoxProvider.Option itemKey="option-2" label="Option 2"/>
      </>
    ),
  }
};

export const ListBoxProviderWithPlacement: Story = {
  args: {
    placement: 'right',
    children: ({ props, selectedOption }) => (
      <Button kind="primary" {...props()}>
        {typeof selectedOption !== 'undefined'
          ? `Selected: ${selectedOption ?? 'none'}`
          : 'Open dropdown placed to the right'
        }
      </Button>
    ),
  },
};

export const ListBoxProviderWithClickTrigger: Story = { args: { triggerAction: 'click' } };
export const ListBoxProviderWithFocusTrigger: Story = { args: { triggerAction: 'focus' } };
export const ListBoxProviderWithHoverTrigger: Story = { args: { triggerAction: 'hover' } };

const ListBoxProviderControlledC = (props: React.ComponentProps<typeof ListBoxProvider>) => {
  const { defaultSelected, defaultOpen, ...propsRest } = props;
  const [open, setOpen] = React.useState<boolean>(defaultOpen ?? false);
  const [selectedOption, setSelectedOption] = React.useState<SelectedState>(defaultSelected ?? null);
  
  return (
    <>
      <p>Open: {open ? 'yes' : 'no'}</p>
      <p>Selected: {selectedOption === null ? '(none)' : formatFruitLabel(selectedOption)}</p>
      <ListBoxProvider
        {...propsRest}
        selected={selectedOption}
        onSelectedChange={({ selected }) => { setSelectedOption(selected); }}
        open={open}
        onOpenChange={({ open }) => { setOpen(open); }}
      />
      <div><Button label="Update selected" onPress={() => { setSelectedOption('item-strawberry'); }}/></div>
      <div><Button label="Update open" onPress={() => { setOpen(open => !open); }}/></div>
    </>
  );
};
export const ListBoxProviderControlled: Story = {
  render: args => <ListBoxProviderControlledC {...args}/>,
};
export const ListBoxProviderControlledWithDefaultSelected: Story = {
  render: args => <ListBoxProviderControlledC {...args} defaultSelected="item-blueberry"/>,
};
export const ListBoxProviderControlledWithDefaultOpen: Story = {
  render: args => <ListBoxProviderControlledC {...args} defaultOpen/>,
};

const ListBoxProviderWithRefC = (props: React.ComponentProps<typeof ListBoxProvider>) => {
  const ref = React.useRef<ListBoxProviderRef>(null);
  
  const logState = async () => {
    // Add a timeout so we have time to open the menu first after clicking the button
    await new Promise(resolve => window.setTimeout(resolve, 1000));
    
    const state = ref.current;
    if (!state) { notify.info(`No ref`); return; }
    notify.info(`Open = ${state.open}, Selected = ${state.selected ?? '(none)'}`);
  };
  const openMenu = () => {
    ref.current?.requestOpenChange({ open: true, forced: false });
  };
  const updateSelected = () => {
    ref.current?.requestSelectedChange({ selected: 'item-blueberry', reason: 'programmatic' });
  };
  
  return (
    <>
      <p><Button label="Log state" onPress={logState}/></p>
      <ListBoxProvider {...props} ref={ref}/>
      <p><Button label="Open menu" onPress={openMenu}/></p>
      <p><Button label="Select Blueberry" onPress={updateSelected}/></p>
    </>
  );
};
export const ListBoxProviderWithRef: Story = {
  render: args => <ListBoxProviderWithRefC {...args}/>,
};

export const ListBoxProviderInForm: Story = {
  decorators: [
    Story => (
      <>
        <form
          id="story-form"
          onSubmit={event => {
            event.preventDefault();
            notify.info(`You have chosen: ${new FormData(event.currentTarget).get('story-listbox') ?? '(none)'}`);
          }}
        />
        <div><Story/></div>
        <button type="submit" form="story-form">Submit</button>
      </>
    ),
  ],
  args: {
    form: 'story-form',
    name: 'story-listbox',
  },
};
