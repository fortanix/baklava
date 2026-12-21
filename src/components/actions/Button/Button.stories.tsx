/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { delay } from '../../../util/time.ts';
import * as React from 'react';
import { classNames as cx } from '../../../util/componentUtil.ts';
import { ErrorBoundary, getErrorMessage } from 'react-error-boundary';

import { LayoutDecorator } from '../../../util/storybook/LayoutDecorator.tsx';
import { loremIpsum } from '../../../util/storybook/LoremIpsum.tsx';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';

import { notify } from '../../overlays/ToastProvider/ToastProvider.tsx';
import { Icon } from '../../graphics/Icon/Icon.tsx';
import { Banner } from '../../containers/Banner/Banner.tsx';

import { type ButtonIconProps, Button } from './Button.tsx';


type ButtonArgs = React.ComponentProps<typeof Button>;
type Story<IconProps extends ButtonIconProps = ButtonIconProps> = StoryObj<typeof Button<IconProps>>;

export default {
  component: Button,
  parameters: {
    layout: 'centered',
    design: { type: 'figma', url: 'https://www.figma.com/design/ymWCnsGfIsC2zCz17Ur11Z/Design-System-UX?node-id=4599-156236&m=dev' },
  },
  tags: ['autodocs'],
  args: {
    unstyled: false,
    label: 'Button',
    kind: 'primary',
    nonactive: false,
    disabled: false,
    onPress: () => { notify.success('You pressed the button.'); },
  },
  decorators: [
    Story => (
      <ErrorBoundary
        FallbackComponent={({ error, resetErrorBoundary }) =>
          <Banner variant="error" style={{ inlineSize: '60cqi' }}
            title="Error"
            actions={<Banner.ActionButton label="Reset" onPress={resetErrorBoundary}/>}
          >
            {getErrorMessage(error)}
          </Banner>
        }
      >
        <Story/>
      </ErrorBoundary>
    ),
  ],
} satisfies Meta<ButtonArgs>;


const BaseStory: Story = {
  args: {},
  render: (args) => <Button {...args}/>,
};

const PrimaryStory: Story = {
  ...BaseStory,
  args: { ...BaseStory.args, kind: 'primary' },
};

export const PrimaryStandard: Story = {
  ...PrimaryStory,
  name: 'Primary [standard]',
};

export const PrimaryHover: Story = {
  ...PrimaryStory,
  name: 'Primary [hover]',
  args: { ...PrimaryStory.args, className: 'pseudo-hover' },
};

export const PrimaryFocus: Story = {
  ...PrimaryStory,
  name: 'Primary [focus]',
  args: { ...PrimaryStory.args, className: 'pseudo-focus-visible' },
};

export const PrimaryNonactive: Story = {
  ...PrimaryStory,
  name: 'Primary [nonactive]',
  args: { ...PrimaryStory.args, nonactive: true },
};

export const PrimaryDisabled: Story = {
  ...PrimaryStory,
  name: 'Primary [disabled]',
  args: { ...PrimaryStory.args, disabled: true },
};

export const Secondary: Story = {
  ...BaseStory,
  name: 'Secondary [standard]',
  args: { ...BaseStory.args, kind: 'secondary' },
};

export const SecondaryHover: Story = {
  ...Secondary,
  name: 'Secondary [hover]',
  args: { ...Secondary.args, className: 'pseudo-hover' },
};

export const SecondaryFocus: Story = {
  ...Secondary,
  name: 'Secondary [focus]',
  args: { ...Secondary.args, className: 'pseudo-focus-visible' },
};

export const SecondaryNonactive: Story = {
  ...Secondary,
  name: 'Secondary [nonactive]',
  args: { ...Secondary.args, nonactive: true },
};

export const SecondaryDisabled: Story = {
  ...Secondary,
  name: 'Secondary [disabled]',
  args: { ...Secondary.args, disabled: true },
};

export const Tertiary: Story = {
  ...BaseStory,
  name: 'Tertiary [standard]',
  args: { ...BaseStory.args, kind: 'tertiary' },
};

export const TertiaryHover: Story = {
  ...Tertiary,
  name: 'Tertiary [hover]',
  args: { ...Tertiary.args, className: 'pseudo-hover' },
};

export const TertiaryFocus: Story = {
  ...Tertiary,
  name: 'Tertiary [focus]',
  args: { ...Tertiary.args, className: 'pseudo-focus-visible' },
};

export const TertiaryNonactive: Story = {
  ...Tertiary,
  name: 'Tertiary [nonactive]',
  args: { ...Tertiary.args, nonactive: true },
};

export const TertiaryDisabled: Story = {
  ...Tertiary,
  name: 'Tertiary [disabled]',
  args: { ...Tertiary.args, disabled: true },
};

export const ButtonWithIcon: Story = {
  ...PrimaryStory,
  args: {
    label: 'I have an icon',
    icon: 'check',
  },
};

type CustomIconProps = ButtonIconProps & { emoji?: string };
const CustomIcon = ({ emoji, className }: CustomIconProps) => <span className={cx(className)}>{emoji}</span>;
export const ButtonWithCustomIcon: Story<ButtonIconProps & { emoji?: string }> = {
  ...PrimaryStory,
  args: {
    label: 'I have an icon',
    icon: 'check',
    Icon: CustomIcon,
    iconProps: { emoji: '🍕' },
  },
};

/** The `line-height` should be reasonable for multi-line content. */
export const ButtonWrapped: Story = {
  ...PrimaryStory,
  args: {
    icon: 'bell',
    label: 'This label wraps to the next line',
    style: { inlineSize: '15ch' },
  },
};

export const ButtonNotWrapped: Story = {
  ...PrimaryStory,
  args: {
    wrap: false,
    icon: 'bell',
    label: 'This label should be truncated with an ellipsis',
    style: { inlineSize: '15ch' },
  },
};

export const AsyncButton: Story = {
  ...PrimaryStory,
  args: {
    ...PrimaryStory.args,
    label: 'Trigger async action',
    async onPress() {
      await delay(2000);
      console.log('Done!');
    },
  },
};

// Note: an infinite `onPress` will cause all React transition to get stuck, due to batching behavior.
// Adding a timeout prevents the rest of the application getting stuck.
export const AsyncButtonInfinite: Story = {
  ...AsyncButton,
  name: 'Async Button [timeout]',
  args: {
    ...PrimaryStory.args,
    label: 'Infinitely pending...',
    async onPress() {
      await new Promise(() => {}); // Infinite wait
    },
    asyncTimeout: 5000,
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    await userEvent.click(button);
  },
};

export const AsyncButtonFailure: Story = {
  ...AsyncButton,
  name: 'Async Button [failure]',
  args: {
    ...PrimaryStory.args,
    label: 'Trigger failure',
    async onPress() {
      await delay(1000);
      await new Promise((_, reject) => { reject(new Error('Something went wrong')); });
    },
  },
};

const Form = (props: React.ComponentProps<'form'>) => {
  const [error, submitAction, isPending] = React.useActionState(
    async (previousState: unknown, formData: FormData) => {
      const delay = (timeMs: number) => new Promise(resolve => window.setTimeout(resolve, timeMs));
      await delay(2000);
      //console.log([...formData.keys()]);
      return null;
    },
    null,
  );
  
  return <form action={submitAction} {...props}/>;
};
export const FormActionButton: Story = {
  ...PrimaryStory,
  args: {
    ...PrimaryStory.args,
    label: 'Submit form',
    onPress: undefined,
  },
  render: (args) => (
    <Form>
      <label>Name: <input type="text" name="name"/></label>
      <Button {...args}/>
    </Form>
  ),
};

export const CustomContent: Story = {
  ...PrimaryStory,
  args: {
    ...PrimaryStory.args,
    'aria-label': 'Custom content', // Make sure to set an aria-label when using custom content to keep it accessible
    children: (
      <span style={{ textDecoration: 'underline' }}>
        Custom content
      </span>
    ),
  },
};

export const CustomContentWithIconBefore: Story = {
  ...PrimaryStory,
  name: 'Custom Content – With icon (before)',
  args: {
    ...PrimaryStory.args,
    'aria-label': 'Button with icon',
    children: <>
      <Icon icon="status-success" className="icon"/>
      Button with icon
    </>,
  },
};

export const CustomContentWithIconAfter: Story = {
  ...PrimaryStory,
  name: 'Custom Content – With icon (after)',
  args: {
    ...PrimaryStory.args,
    'aria-label': 'Button with icon',
    children: <>
      Button with icon
      <Icon icon="caret-down" className="icon"/>
    </>,
  },
};

export const ButtonWithSuffix: Story = {
  ...PrimaryStory,
  args: {
    ...PrimaryStory.args,
    label: 'Button with suffix',
    suffix: <Icon icon="caret-down"/>,
  },
};

export const ButtonWithSuffixOverflow: Story = {
  ...PrimaryStory,
  decorators: [Story => <LayoutDecorator size="medium"><Story/></LayoutDecorator>],
  args: {
    ...PrimaryStory.args,
    label: `The suffix should still be visible: ${loremIpsum()}`,
    wrap: false,
    suffix: <Icon icon="caret-down"/>,
  },
};

/**
 * Buttons come with some padding around the text. If you want to trim this, set `trimmed="true"`. This can be
 * useful, for example when you want to control the height of the button, or make it fit a single line height.
 */
export const ButtonTrimmed: Story = {
  ...Tertiary,
  name: 'Trimmed',
  args: {
    ...Tertiary.args,
    trimmed: true,
    'aria-label': 'Trimmed button',
    children: <>
      Trimmed button
      <Icon icon="caret-down" className="icon"/>
    </>,
    style: { background: 'light-dark(white, black)' },
  },
};

export const ButtonWithAriaLabel: Story = {
  ...PrimaryStory,
  args: {
    'aria-label': 'Button with aria-label',
  },
};
