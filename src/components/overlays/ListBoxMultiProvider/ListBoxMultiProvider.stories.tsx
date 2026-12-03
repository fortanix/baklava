/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import type { Meta, StoryObj } from '@storybook/react-vite';

import * as React from 'react';

import { notify } from '../ToastProvider/ToastProvider.tsx';
import { Button } from '../../actions/Button/Button.tsx';
import { Input } from '../../forms/controls/Input/Input.tsx';
import { InputSearch } from '../../forms/controls/Input/InputSearch.tsx';

import {
  type ItemKey,
  type SelectedState,
  type ListBoxMultiProviderRef,
  ListBoxMultiProvider,
} from './ListBoxMultiProvider.tsx';


type ListBoxMultiProviderArgs = React.ComponentProps<typeof ListBoxMultiProvider>;
type Story = StoryObj<ListBoxMultiProviderArgs>;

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
  component: ListBoxMultiProvider,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
  },
  args: {
    label: 'Test list box multi provider',
    children: ({ props, selectedOptions }) => {
      const selectedLabels = Array.from(selectedOptions).map(key => formatFruitLabel(key)).join(', ');
      return (
        <Button kind="primary" {...props()}>
          {selectedOptions.size > 0 ? `Selected: ${selectedLabels}` : 'Open dropdown'}
        </Button>
      );
    },
    items: (
      <>
        {Object.keys(fruits).map(fruitKey =>
          <ListBoxMultiProvider.Option key={fruitKey} itemKey={fruitKey} label={formatFruitLabel(fruitKey)}/>
        )}
      </>
    ),
    onSelectedChange: ({ selected }) => { console.log('Selected:', selected); },
  },
  render: (args) => <ListBoxMultiProvider {...args}/>,
} satisfies Meta<ListBoxMultiProviderArgs>;


export const ListBoxMultiProviderStandard: Story = {};

/** When using up/down arrow keys, focus should not change in the empty case (since there is focusable element). */
export const ListBoxProviderEmpty: Story = {
  args: {
    defaultSelected: new Set(),
    items: null,
  },
};

export const ListBoxMultiProviderWithDefaultSelected: Story = {
  args: {
    defaultSelected: new Set(['item-blueberry', 'item-cherry', 'item-mango']),
  },
};
export const ListBoxMultiProviderWithDefaultOpen: Story = { args: { defaultOpen: true } };

export const ListBoxProviderWithInput: Story = {
  args: {
    children: ({ props, selectedOptions }) => (
      <Input {...props()}
        value={selectedOptions.size > 0 ? `Selected: ${selectedOptions.size} options` : 'Open dropdown'}
        onChange={() => {}}
      />
    ),
  },
};

export const ListBoxMultiProviderWithInputItem: Story = {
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
        <ListBoxMultiProvider.Segment sticky="start">
          <InputSearch/>
        </ListBoxMultiProvider.Segment>
        <ListBoxMultiProvider.Option itemKey="option-1" label="Option 1"/>
        <ListBoxMultiProvider.Option itemKey="option-2" label="Option 2"/>
      </>
    ),
  }
};

export const ListBoxMultiProviderWithPlacement: Story = {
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

export const ListBoxMultiProviderWithClickTrigger: Story = { args: { triggerAction: 'click' } };
export const ListBoxMultiProviderWithFocusTrigger: Story = { args: { triggerAction: 'focus' } };
export const ListBoxMultiProviderWithHoverTrigger: Story = { args: { triggerAction: 'hover' } };


const ListBoxMultiProviderControlledC = (props: React.ComponentProps<typeof ListBoxMultiProvider>) => {
  const { defaultSelected, defaultOpen, ...propsRest } = props;
  const [open, setOpen] = React.useState<boolean>(defaultOpen ?? false);
  const [selectedOptions, setSelectedOptions] = React.useState<SelectedState>(defaultSelected ?? new Set());
  
  return (
    <>
      <p>Open: {open ? 'yes' : 'no'}</p>
      <p>Selected: {[...selectedOptions].map(itemKey => formatFruitLabel(itemKey)).join(', ') || '(none)'}</p>
      <ListBoxMultiProvider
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
export const ListBoxMultiProviderControlled: Story = {
  render: args => <ListBoxMultiProviderControlledC {...args}/>,
};
export const ListBoxMultiProviderControlledWithDefault: Story = {
  render: args => (
    <ListBoxMultiProviderControlledC
      {...args}
      defaultSelected={new Set([
        'item-blueberry',
        'item-cherry',
        'item-mango',
      ])}
    />
  ),
};
export const ListBoxMultiProviderControlledWithDefaultOpen: Story = {
  render: args => <ListBoxMultiProviderControlledC {...args} defaultOpen/>,
};


const ListBoxMultiProviderWithRefC = (props: React.ComponentProps<typeof ListBoxMultiProvider>) => {
  const ref = React.useRef<ListBoxMultiProviderRef>(null);
  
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
      <ListBoxMultiProvider {...props} ref={ref}/>
      <p><Button label="Open menu" onPress={openMenu}/></p>
      <p><Button label="Select Blueberry" onPress={updateSelected}/></p>
    </>
  );
};
export const ListBoxMultiProviderWithRef: Story = {
  render: args => <ListBoxMultiProviderWithRefC {...args}/>,
};

export const ListBoxMultiProviderInForm: Story = {
  decorators: [
    Story => (
      <>
        <form
          id="story-form"
          onSubmit={event => {
            event.preventDefault();
            const selected = new FormData(event.currentTarget).getAll('story-listbox-multi[]');
            notify.info(`You have chosen: ${selected.join(', ') || '(none)'}`);
          }}
        />
        <div><Story/></div>
        <button type="submit" form="story-form">Submit</button>
      </>
    ),
  ],
  args: {
    form: 'story-form',
    name: 'story-listbox-multi',
  },
};
