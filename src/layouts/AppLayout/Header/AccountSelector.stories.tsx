/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import * as React from 'react';
import { classNames as cx } from '../../../util/componentUtil.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';
import { loremIpsumParagraph } from '../../../util/storybook/LoremIpsum.tsx';
import { LayoutDecorator } from '../../../util/storybook/LayoutDecorator.tsx';

import { Icon } from '../../../components/graphics/Icon/Icon.tsx';

import { type SelectedState, AccountSelector } from './AccountSelector.tsx';


type AccountSelectorArgs = React.ComponentProps<typeof AccountSelector>;
type Story = StoryObj<AccountSelectorArgs>;

export default {
  component: AccountSelector,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
  },
  args: {
    accounts: (
      <>
        {Array.from({ length: 30 }, (_, index) => `Account ${index + 1}`).map(name =>
          <AccountSelector.Option key={`account_${name}`} itemKey={`account_${name}`} icon="account" label={name}/>
        )}
        <AccountSelector.Footer>
          <AccountSelector.Action itemKey="action_add-account" label="Add account" onPress={() => {}}/>
        </AccountSelector.Footer>
      </>
    ),
    children: selected => selected === null ? 'Accounts' : selected.replace('account_', 'Account '),
  },
  render: (args) => <AccountSelector {...args}/>,
} satisfies Meta<AccountSelectorArgs>;


export const AccountSelectorStandard: Story = {
  decorators: [Story => <LayoutDecorator size="x-small" resize="inline"><Story/></LayoutDecorator>],
};

/** In narrow containers, the selector should shrink down up until only the icon and caret are visible. */
export const AccountSelectorShrunk: Story = {
  decorators: [Story => <LayoutDecorator resize="inline" style={{ inlineSize: '5.5em' }}><Story/></LayoutDecorator>],
};

export const AccountSelectorWithMenuOverflow: Story = {
  args: {
    menuProviderProps: { defaultOpen: true },
    accounts: (
      <>
        <AccountSelector.Option key="account_long" itemKey="account_long" icon="account" label={loremIpsumParagraph}/>
        {Array.from({ length: 30 }, (_, index) => `Account ${index + 1}`).map(name =>
          <AccountSelector.Option key={`account_${name}`} itemKey={`account_${name}`} icon="account" label={name}/>
        )}
        <AccountSelector.Footer>
          <AccountSelector.Action itemKey="action_add-account" label="Add account" onPress={() => {}}/>
        </AccountSelector.Footer>
      </>
    ),
  },
};

const AccountSelectorControlledC = () => {
  const [selected, setSelected] = React.useState<SelectedState>('account_2');
  
  return (
    <AccountSelector
      selected={selected}
      onSelectedChange={({ selected }) => { setSelected(selected); }}
      accounts={
        Array.from({ length: 30 }, (_, index) => `Account ${index + 1}`).map((name, index) =>
          <AccountSelector.Option
            // biome-ignore lint/suspicious/noArrayIndexKey: Index is fine for the purpose of this story
            key={`account_${index + 1}`}
            itemKey={`account_${index + 1}`}
            icon="account"
            label={name}
          />
        )
      }
    >
      {selectedAccount => selectedAccount === null ? 'Accounts' : selectedAccount.replace('account_', 'Account ')}
    </AccountSelector>
  );
};
export const AccountSelectorControlled: Story = {
  render: args => <AccountSelectorControlledC {...args}/>,
};

const CustomImage = ({ id, className, style }: Partial<React.ComponentProps<typeof Icon>>) => (
  <img
    alt=""
    src={`https://picsum.photos/id/${id}/200/300`}
    className={cx(className)}
    // Note: the consumer is responsible for providing the styling for any custom icons/images
    style={{
      objectFit: 'cover',
      padding: 0,
      aspectRatio: 1,
      borderRadius: '50%',
      ...style,
    }}
  />
);
const CustomOptionImage = ({ id, className, style }: Partial<React.ComponentProps<typeof Icon>>) => (
  <img
    alt=""
    src={`https://picsum.photos/id/${id}/200/300`}
    className={cx(className)}
    // Note: the consumer is responsible for providing the styling for any custom icons/images
    style={{
      objectFit: 'cover',
      padding: 0,
      aspectRatio: 1,
      inlineSize: '1.6em',
      borderRadius: '50%',
      ...style,
    }}
  />
);
const AccountSelectorControlledCustomImageC = () => {
  const [selected, setSelected] = React.useState<SelectedState>('account_1');
  
  return (
    <AccountSelector
      selected={selected}
      onSelectedChange={({ selected }) => { setSelected(selected); }}
      selectedIcon={(Number(selected?.replace('account_', '')) - 1) % 2 === 0
        ? props => (
          <CustomImage {...props} id={selected?.replace('account_', '') ?? undefined}/>
        )
        : undefined
      }
      accounts={
        Array.from({ length: 30 }, (_, index) => `Account ${index + 1}`).map((name, index) =>
          <AccountSelector.Option
            // biome-ignore lint/suspicious/noArrayIndexKey: Dummy data
            key={`account_${index + 1}`}
            itemKey={`account_${index + 1}`}
            label={name}
            iconProps={{ id: name.replace('Account ', '') }}
            icon={index % 2 === 0 ? props => <CustomOptionImage {...props}/> : 'account'}
          />
        )
      }
      menuProviderProps={{ defaultOpen: true }}
    >
      {selectedAccount => selectedAccount === null ? 'Accounts' : selectedAccount.replace('account_', 'Account ')}
    </AccountSelector>
  );
};
export const AccountSelectorControlledCustomImage: Story = {
  render: args => <AccountSelectorControlledCustomImageC {...args}/>,
};
