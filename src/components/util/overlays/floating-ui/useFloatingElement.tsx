/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { CustomCloseWatcher } from '../../../../util/CloseWatcher.ts';

import * as React from 'react';
import { useControllableStateFromProps } from '../../../../util/hooks/useControllableState.ts';

import {
  type Side,
  type Alignment,
  type Placement,
  autoUpdate,
  offset,
  shift,
  limitShift,
  flip,
  hide,
  arrow,
  type ElementProps,
  type UseRoleProps,
  type UseFloatingOptions,
  type FlipOptions,
  type ShiftOptions,
  type ReferenceType,
  type ExtendedRefs,
  type FloatingContext,
  useFloating,
  // Interactions
  useRole,
  useFocus,
  useClick,
  useDismiss,
  useDelayGroup,
  useHover,
  type UseInteractionsReturn,
  useInteractions,
  useTransitionStatus,
} from '@floating-ui/react';
import {
  type OpenChangeEvent as BaseOpenChangeEvent,
  type OpenStateProps as BaseOpenStateProps,
  type UsePopoverOptions,
  usePopover,
} from '../popover/usePopover.ts';


export type { Placement };

type FloatingUiOpenChangeReason = Parameters<Required<UseFloatingOptions>['onOpenChange']>[2];
export type OpenChangeEvent = BaseOpenChangeEvent & {
  reason?: undefined | FloatingUiOpenChangeReason | 'list-navigation-first' | 'list-navigation-last',
};
export type OpenStateProps = Omit<BaseOpenStateProps, 'onOpenChange'> & {
  onOpenChange?: undefined | ((event: OpenChangeEvent) => void),
};


/* Reference: https://github.com/floating-ui/floating-ui/blob/master/website/pages/docs/custom-hooks.mdx */

const noop = () => {};

/**
 * Floating UI interaction hook to sync the `isOpen` state with browser `popover` state.
 */
const usePopoverInteraction = <E extends HTMLElement>(
  context: FloatingContext,
  options: UsePopoverOptions<E>,
): ElementProps => {
  const anchorEl = context.elements.reference;
  
  // Pipe the `OpenChange` event through `floating-ui`
  const onOpenChange = React.useCallback(({ open, forced }: BaseOpenChangeEvent) => {
    // We need to communicate `forced` somehow. Use the `reason` argument for this purpose.
    // biome-ignore lint/suspicious/noExplicitAny: See above.
    context.onOpenChange(open, undefined, '_bk-popover-forced' as any);
  }, [context.onOpenChange]);
  
  const popoverController = React.useMemo(() => ({
    source: anchorEl instanceof HTMLElement ? anchorEl : null,
    open: context.open,
    onOpenChange,
  }), [anchorEl, context.open, onOpenChange]);
  const { popoverProps } = usePopover(popoverController, {
    popoverBehavior: options.popoverBehavior,
  });
  
  /*
  // Must be memoized, since this is used as a memo dep in `useInteractions`
  const referenceProps = React.useMemo<React.HTMLProps<Element>>(() => ({
    popoverTarget: popoverId,
    style: {},
  }), []);
  */
  
  // Must be memoized, since this is used as a memo dep in `useInteractions`
  const floatingProps = React.useMemo<React.HTMLProps<HTMLElement>>(() => ({
    ref: popoverProps.ref,
    popover: options.popoverBehavior,
  }), [popoverProps.ref, options.popoverBehavior]);
  
  return {
    //reference: referenceProps,
    floating: floatingProps,
  };
};


export type FocusChangeEvent = { focused: boolean, nativeEvent: FocusEvent };
type UseFocusTrackerOptions = {
  /** Whether to enable this interaction. Useful for conditional usage of the hook. */
  enabled?: undefined | boolean,
  
  /** Event listener callback to be called when focus state changes. */
  onFocusChange?: undefined | ((event: FocusChangeEvent) => void),
};
/**
 * Tracks whether focus is currently inside or outside of the anchor+popover pair of elements.
 */
const useFocusTracker = (context: FloatingContext, options: UseFocusTrackerOptions = {}): ElementProps => {
  const enabled = options.enabled ?? true;
  
  const anchorEl = context.elements.reference;
  const popoverEl = context.elements.floating;
  
  const onFocusChangeEvent = React.useEffectEvent(options.onFocusChange ?? noop);
  React.useEffect(() => {
    if (!enabled) { return; }
    
    const handleFocusChange = (event: FocusChangeEvent) => {
      onFocusChangeEvent(event);
    };
    context.events.on('_bk-focus-change', handleFocusChange);
    return () => {
      context.events.off('_bk-focus-change', handleFocusChange);
    };
  }, [enabled, context.events]);
  
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current): Mutable ref
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current._bkFocused): Mutable ref
  const handleReferenceFocus = React.useCallback(({ nativeEvent }: React.FocusEvent) => {
    if (!enabled) { return; }
    
    if (!context.dataRef.current._bkFocused) {
      context.dataRef.current._bkFocused = true;
      context.events.emit('_bk-focus-change', { focused: true, nativeEvent });
    }
  }, [enabled, context.events.emit]);
  
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current): Mutable ref
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current._bkFocused): Mutable ref
  const handleReferenceBlur = React.useCallback((event: React.FocusEvent) => {
    if (!enabled) { return; }
    
    const anchorEl = event.currentTarget;
    
    const isInside = event.relatedTarget instanceof Node && (
      popoverEl && popoverEl.isConnected && popoverEl.contains(event.relatedTarget)
        || anchorEl.contains(event.relatedTarget)
    );
    
    if (!isInside) {
      if (context.dataRef.current._bkFocused) {
        context.dataRef.current._bkFocused = false;
        context.events.emit('_bk-focus-change', { focused: false, nativeEvent: event.nativeEvent });
      }
    }
  }, [enabled, popoverEl, context.events.emit]);
  
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current): Mutable ref
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current._bkFocused): Mutable ref
  const handleFloatingFocus = React.useCallback(({ nativeEvent }: React.FocusEvent) => {
    if (!enabled) { return; }
    
    if (!context.dataRef.current._bkFocused) {
      context.dataRef.current._bkFocused = true;
      context.events.emit('_bk-focus-change', { focused: true, nativeEvent });
    }
  }, [enabled, context.events.emit]);
  
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current): Mutable ref
  // biome-ignore lint/correctness/useExhaustiveDependencies(context.dataRef.current._bkFocused): Mutable ref
  const handleFloatingBlur = React.useCallback((event: React.FocusEvent) => {
    if (!enabled) { return; }
    
    const popoverEl = event.currentTarget;
    
    const isInside = event.relatedTarget instanceof Node
      && (
        (anchorEl instanceof Node && anchorEl.contains(event.relatedTarget))
        || popoverEl.contains(event.relatedTarget)
      );
    
    if (!isInside) {
      // Give the component a little bit of time to perform its own internal focus management. For example:
      // in `DatePicker` (react-datepicker), navigating by keyboard (arrow keys) to a day from another month will
      // cause a re-render to switch to another month, during which a `focusout` happens.
      window.setTimeout(() => {
        if (!popoverEl.isConnected) { return; } // Make sure the popover element is still there after the timeout
        
        const isInside = document.activeElement instanceof Node
          && (
            (anchorEl instanceof Node && anchorEl.contains(document.activeElement))
            || popoverEl.contains(document.activeElement)
          );
        if (!isInside) {
          if (context.dataRef.current._bkFocused) {
            context.dataRef.current._bkFocused = false;
            context.events.emit('_bk-focus-change', { focused: false, nativeEvent: event.nativeEvent });
          }
        }
      }, 0);
    }
  }, [enabled, anchorEl, context.events.emit]);
  
  // The following must be memoized, since these are used as memo deps in `useInteractions`
  const referenceProps = React.useMemo<React.HTMLProps<Element>>(() => ({
    onFocus: handleReferenceFocus,
    onBlur: handleReferenceBlur,
  }), [handleReferenceFocus, handleReferenceBlur]);
  const floatingProps = React.useMemo<React.HTMLProps<HTMLElement>>(() => ({
    onFocus: handleFloatingFocus,
    onBlur: handleFloatingBlur,
  }), [handleFloatingFocus, handleFloatingBlur]);
  
  return {
    reference: referenceProps,
    floating: floatingProps,
  };
};


type UseFocusInteractiveOptions = {
  /** Whether to enable this interaction. Useful for conditional usage of the hook. */
  enabled?: undefined | boolean,
};
/**
 * Floating UI interaction hook for interactive focus trigger.
 */
const useFocusInteractive = (context: FloatingContext, options: UseFocusInteractiveOptions = {}): ElementProps => {
  const { elements, onOpenChange } = context;
  const enabled = options.enabled ?? true;
  
  const anchorEl = elements.reference;
  const popoverEl = elements.floating;
  
  React.useEffect(() => {
    if (!enabled) { return; }
    
    const handleFocusChange = (event: FocusChangeEvent) => {
      if (context.open && !event.focused) {
        onOpenChange(false, event.nativeEvent, 'focus-out');
      } else if (!context.open && event.focused) {
        onOpenChange(true, event.nativeEvent, 'focus');
      }
    };
    context.events.on('_bk-focus-change', handleFocusChange);
    return () => {
      context.events.off('_bk-focus-change', handleFocusChange);
    };
  }, [enabled, context.events, context.open, onOpenChange]);
  
  // Handle click outside
  React.useEffect(() => {
    if (!enabled || !context.open) { return; }
    
    const controller = new AbortController();
    
    // Note: should use `pointerdown` here, not `click`, because focus happens on `pointerdown`. If we do `click`,
    // we can get a desync by a `pointerdown` on the anchor (which focuses, and thus opens the popover), and then a
    // `pointerup` outside the anchor (which then closes the popover but doesn't affect the focus state).
    document.addEventListener('pointerdown', event => {
      if (!anchorEl || !(anchorEl instanceof Node)) { return; }
      
      const isInside = event.target instanceof Node
        && (anchorEl.contains(event.target) || popoverEl?.contains(event.target));
      
      if (!isInside) {
        // Set a timeout, to give the component the chance to run some logic (e.g. focus guards).
        // FIXME: use React `flushSync()` here?
        window.setTimeout(() => {
          const isInside = document.activeElement instanceof Node
            && (
              anchorEl.contains(document.activeElement) || popoverEl?.contains(document.activeElement)
            );
          if (!isInside) {
            onOpenChange(false, event, 'outside-press');
          }
        }, 0);
      }
    }, { signal: controller.signal });
    
    return () => { controller.abort(); };
  }, [enabled, context.open, anchorEl, popoverEl, onOpenChange]);
  
  const handleReferenceKeyDown = React.useCallback((event: React.KeyboardEvent) => {
    if (!enabled) { return; }
    
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); // Prevent scrolling
      onOpenChange(true, event.nativeEvent, 'list-navigation');
    }
    
    if (event.key === 'Enter' || event.key === ' ') {
      onOpenChange(!context.open, event.nativeEvent, 'reference-press');
    }
  }, [context.open, enabled, onOpenChange]);
  
  // The following must be memoized, since these are used as memo deps in `useInteractions`
  const referenceProps = React.useMemo<React.HTMLProps<Element>>(() => ({
    onKeyDown: handleReferenceKeyDown,
  }), [handleReferenceKeyDown]);
  
  return {
    reference: referenceProps,
  };
};

type UseComboBoxOptions = {
  /** Whether to enable this interaction. Useful for conditional usage of the hook. */
  enabled?: undefined | boolean,
  
  /** The popover behavior option as configured on `useFloatingElement`. */
  popoverBehavior?: UsePopoverOptions<HTMLElement>['popoverBehavior'],
};
/**
 * Floating UI interaction hook for combobox trigger.
 */
const useComboBoxInteraction = (context: FloatingContext, options: UseComboBoxOptions = {}): ElementProps => {
  const { elements, onOpenChange } = context;
  const enabled = options.enabled ?? true;
  const popoverBehavior = options.popoverBehavior;
  
  const anchorEl = elements.reference;
  const popoverEl = elements.floating;
  
  React.useEffect(() => {
    if (!enabled) { return; }
    
    const handleFocusChange = (event: FocusChangeEvent) => {
      if (context.open && !event.focused) {
        onOpenChange(false, event.nativeEvent, 'focus-out');
      }
    };
    context.events.on('_bk-focus-change', handleFocusChange);
    return () => {
      context.events.off('_bk-focus-change', handleFocusChange);
    };
  }, [enabled, context.events, context.open, onOpenChange]);
  
  // Close on `Escape`
  // FIXME: this is currently very global, any Escape on the document will cause all open popovers to close immediately.
  // `CustomCloseWatcher` doesn't currently implement the stacking mechanism of native `CloseWatcher`.
  React.useEffect(() => {
    if (!enabled || !context.open) { return; }
    
    const watcher = new CustomCloseWatcher();
    watcher.onclose = event => {
      // Perform focus restoration back to the anchor (note: in `popover=auto/hint` the browser does this automatically)
      if (popoverBehavior === 'manual' && anchorEl instanceof HTMLElement && popoverEl instanceof HTMLElement) {
        const isFocusInside = document.activeElement instanceof Node
          && (
            (anchorEl instanceof Node && anchorEl.contains(document.activeElement))
            || popoverEl.contains(document.activeElement)
          );
        
        if (isFocusInside) {
          anchorEl.focus();
        }
      }
      
      onOpenChange(false, event, 'escape-key');
    };
    
    return () => {
      watcher.destroy();
    };
  }, [enabled, popoverBehavior, context.open, onOpenChange, anchorEl, popoverEl]);
  
  // Handle click outside
  React.useEffect(() => {
    if (!enabled || !context.open) { return; }
    
    const controller = new AbortController();
    
    document.addEventListener('pointerdown',
      (event) => {
        if (!anchorEl || !(anchorEl instanceof Node)) { return; }
        
        const isInside =
          event.target instanceof Node &&
          (anchorEl.contains(event.target) || popoverEl?.contains(event.target));
        
        if (!isInside) {
          window.setTimeout(() => {
            const isInside =
              document.activeElement instanceof Node &&
              (anchorEl.contains(document.activeElement) ||
                popoverEl?.contains(document.activeElement));
            
            if (!isInside) {
              onOpenChange(false, event, 'outside-press');
            }
          }, 0);
        }
      },
      { signal: controller.signal },
    );
    
    return () => {
      controller.abort();
    };
  }, [enabled, context.open, anchorEl, popoverEl, onOpenChange]);
  
  // On click, toggle the floating element
  const handleReferenceClick = React.useCallback((event: React.MouseEvent) => {
    if (!enabled) { return; }
    
    // FIXME: when the reference is an editable input, maybe we shouldn't do this and instead open only when focused
    // and the user requests opening through keyboard (arrow keys).
    
    // Note: only handle pointer device clicks (`event.detail > 0`), `Enter` and `Space` keys are handled separately
    if (event.detail > 0) {
      onOpenChange(!context.open, event.nativeEvent, 'click');
    }
  }, [enabled, context.open, onOpenChange]);
  
  // On up/down arrow key, open the floating element
  const handleReferenceKeyDown = React.useCallback((event: React.KeyboardEvent) => {
    if (!enabled) { return; }
    
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); // Prevent scrolling
      onOpenChange(true, event.nativeEvent, 'list-navigation');
    }
    // Note: check for `event.defaultPrevented` to allow consumers to override this behavior
    if ((event.key === 'Enter' || event.key === ' ') && !event.defaultPrevented) {
      onOpenChange(!context.open, event.nativeEvent, 'reference-press');
    }
  }, [context.open, enabled, onOpenChange]);
  
  // The following must be memoized, since these are used as memo deps in `useInteractions`
  const referenceProps = React.useMemo<React.HTMLProps<Element>>(() => ({
    onClick: handleReferenceClick,
    onKeyDown: handleReferenceKeyDown,
  }), [handleReferenceClick, handleReferenceKeyDown]);
  
  return {
    reference: referenceProps,
  };
};

export type UseFloatingElementOptions = OpenStateProps & {
  /** Callback to be called when the focus state (for anchor+popover pair) changes. Optional. */
  onFocusChange?: undefined | ((event: FocusChangeEvent) => void),
  
  /** The popover type for the floating element. Default: `'manual'`. */
  popoverBehavior?: undefined | UsePopoverOptions<HTMLElement>['popoverBehavior'],
  
  /** The ARIA role for this element (e.g. `'tooltip'`, `'listbox'`, `'combobox'`). */
  role?: undefined | UseRoleProps['role'],
  
  /**
   * The kind of keyboard interactions to configure on the floating element. Default: `'default'`.
   * - 'none': No keyboard interactions set.
   * - 'default': Acts as a menu button [1] (e.g. "enter" key will activate the popover).
   *   [1] https://www.w3.org/WAI/ARIA/apg/patterns/menu-button
   * - 'form-control': Appropriate keyboard interactions for a form control (e.g. "enter" key should trigger submit).
   */
  keyboardInteractions?: undefined | 'none' | 'default' | 'form-control',
  
  /**
   * The action on the reference element that should cause the floating element to open. Default: `'click'`.
   * - `click`: Clicking on the reference element will toggle the floating element.
   * - `hover`: The floating element will be open when the user hovers on or focuses the reference element.
   * - `focus`: The floating element will be open when the reference element is focused.
   * - `focus-interactive`: The floating element will be open when the reference element is focused, or when the user
   *   focuses an element inside of the floating element. Clicking inside the floating element (thus losing focus) will
   *   also not close it, light dismiss will only occur when clicking outside of the floating/reference element.
   * - `combobox`: The floating element will be open when the reference element is clicked, or when arrow keys are
   *   pressed. Clicking inside the floating element (thus losing focus) will not close it, light dismiss will 
   *   happen when clicking outside OR when a browser close event happens (e.g. Escape).
   */
  triggerAction?: undefined | 'none' | 'click' | 'hover' | 'focus' | 'focus-interactive' | 'combobox',
  
  /** Where to place the floating element, relative to the reference element. */
  placement?: undefined | Placement,
  
  /** The offset (in pixels) of the floating element relative to the reference element. */
  offset?: undefined | number,
  
  /* Enable more precise tracking of the anchor, at the cost of performance. Default: `false`. */
  enablePreciseTracking?: undefined | boolean,
  
  /** Boundary around the floating element that will be used for things like overflow detection. */
  boundary?: undefined | Element,
  
  /** Reference to an arrow element (like a tooltip arrow), if any. */
  arrowRef?: undefined | null | React.RefObject<Element>,
  
  /**
   * Whether this has a delay group.
   * @see https://floating-ui.com/docs/floatingdelaygroup
   */
  hasDelayGroup?: undefined | boolean,
  
  /** Additional options to pass to the internal `useFloating` hook. */
  floatingUiOptions?: undefined | UseFloatingOptions,
  /** Additional options to pass to the internal `flip` middleware. */
  floatingUiFlipOptions?: undefined | FlipOptions,
  /** Additional options to pass to the internal `shift` middleware. */
  floatingUiShiftOptions?: undefined | ShiftOptions,
  /** Additional interactions to pass to the internal `useFloating` hook. */
  floatingUiInteractions?: undefined | ((context: FloatingContext) => Array<undefined | ElementProps>),
};

export type UseFloatingElementResult = {
  context: FloatingContext,
  isOpen: boolean,
  requestOpenChange: (event: OpenChangeEvent) => void,
  isMounted: boolean,
  refs: ExtendedRefs<ReferenceType>,
  placement: Placement,
  floatingStyles: React.CSSProperties,
  getReferenceProps: UseInteractionsReturn['getReferenceProps'],
  getFloatingProps: UseInteractionsReturn['getFloatingProps'],
  getItemProps: UseInteractionsReturn['getItemProps'],
};

/**
 * Configure an element to float on top of the content, and is anchored to some reference element. Internally uses
 * `useFloating` from `floating-ui`.
 */
export const useFloatingElement = <E extends HTMLElement>(
  options: UseFloatingElementOptions = {},
): UseFloatingElementResult => {
  const opts = {
    ...options,
    open: options.open ?? undefined,
    defaultOpen: options.defaultOpen ?? undefined,
    onOpenChange: options.onOpenChange ?? undefined,
    onFocusChange: options.onFocusChange ?? undefined,
    popoverBehavior: options.popoverBehavior ?? 'manual',
    role: options.role,
    triggerAction: options.triggerAction ?? 'click',
    placement: options.placement ?? 'top',
    offset: options.offset ?? 0,
    keyboardInteractions: options.keyboardInteractions ?? 'default',
    enablePreciseTracking: options.enablePreciseTracking ?? false,
    boundary: options.boundary ?? undefined,
    arrowRef: options.arrowRef ?? null,
    hasDelayGroup: options.hasDelayGroup ?? false,
    
    floatingUiOptions: options.floatingUiOptions ?? {},
    floatingUiFlipOptions: options.floatingUiFlipOptions ?? {},
    floatingUiShiftOptions: options.floatingUiShiftOptions ?? {},
    floatingUiInteractions: options.floatingUiInteractions ?? (() => []),
  } as const satisfies Required<UseFloatingElementOptions>;
  
  // Floating UI middleware. Note: the order matters here (each modifies the coordinates in sequence).
  const middleware: UseFloatingOptions['middleware'] = [
    // Offset the floating element from the reference element
    offset(opts.offset),
    // Flip the side in case of overflow
    flip({
      fallbackAxisSideDirection: 'end',
      //fallbackStrategy: 'initialPlacement',
      crossAxis: false, // Useful with `shift()`, see: https://floating-ui.com/docs/flip
      ...(opts.boundary ? { boundary: opts.boundary } : {}),
      ...opts.floatingUiFlipOptions,
    }),
    // Shift the floating element on the cross-axis in case of overflow
    shift({
      limiter: limitShift({ offset: 10 }),
      ...(opts.boundary ? { boundary: opts.boundary } : {}),
      ...opts.floatingUiShiftOptions,
    }),
  ];
  
  if (opts.triggerAction === 'hover') {
    middleware.push(hide({
      strategy: 'escaped',
      ...(opts.boundary ? { boundary: opts.boundary } : {}),
    }));
  }
  if (opts.arrowRef) {
    middleware.push(arrow({ element: opts.arrowRef }));
  }
  
  const {
    state: openState,
    requestStateChange: requestOpenChange,
  } = useControllableStateFromProps<boolean, OpenChangeEvent>(
    {
      state: opts.open,
      defaultState: opts.defaultOpen,
      onStateChange: opts.onOpenChange,
    },
    {
      debugName: 'useFloatingElement',
      propName: 'open',
      defaultStateFallback: false,
      stateFromEvent: event => event.open,
    },
  );
  
  const onOpenChangeFloatingUi = React.useCallback<Required<UseFloatingOptions>['onOpenChange']>(
    (isOpen, event, floatingUiReason) => {
      // For form controls (e.g. `Select`), 'Enter' key events on the reference element should be ignored, these should
      // instead trigger the default form submit behavior. This holds both when currently open or not open.
      const shouldIgnoreEnter = opts.keyboardInteractions === 'form-control';
      const isEnterKeyEvent = event instanceof KeyboardEvent && event.key === 'Enter';
      if (shouldIgnoreEnter && isEnterKeyEvent && floatingUiReason === 'reference-press') {
        return;
      }
      
      // @ts-ignore
      const forced = floatingUiReason === '_bk-popover-forced';
      
      const reason = ((): OpenChangeEvent['reason'] => {
        // @ts-ignore
        if (floatingUiReason === '_bk-popover-forced') {
          return undefined;
        }
        
        // Note: when Alt is held, the popover should still open but without the focus change
        if (floatingUiReason === 'list-navigation' && event instanceof KeyboardEvent && !event.altKey) {
          if (event.key === 'ArrowDown') {
            return 'list-navigation-first';
          } else if (event.key === 'ArrowUp') {
            return 'list-navigation-last';
          }
        }
        return floatingUiReason;
      })();
      
      requestOpenChange({ open: isOpen, forced, reason });
    },
    [opts.keyboardInteractions, requestOpenChange],
  );
  
  // FIXME: if `isPositioned` is `false`, should the floating element be hidden to prevent position flicker?
  const { context, refs, placement, floatingStyles, isPositioned } = useFloating<E>({
    // Controlled state
    open: openState,
    onOpenChange: onOpenChangeFloatingUi,
    
    // Options
    placement: opts.placement,
    strategy: 'fixed', // Use `fixed` to contain within the viewport (as opposed to containing block with `absolute`)
    
    // Callback to update the positioning
    whileElementsMounted: (referenceEl, floatingEl, update) => {
      const cleanup = autoUpdate(referenceEl, floatingEl, update, {
        animationFrame: opts.enablePreciseTracking,
      });
      return cleanup;
    },
    
    ...opts.floatingUiOptions,
    middleware: [
      ...middleware,
      ...(opts.floatingUiOptions.middleware ?? []),
    ],
  });
  
  // Interactions
  // Note: floating-ui interactions may call React hooks, so make sure to apply the rules of React hooks here. For
  // conditional rendering, use the various `enabled` options.
  
  // Note: for `role="tooltip"`, no `aria-haspopup` is necessary on the anchor because it is not interactive:
  // https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-haspopup
  const role = useRole(context, {
    ...opts.role ? { role: opts.role } : {},
  });
  
  const interactions: Array<ElementProps> = [
    role,
    usePopoverInteraction(context, { popoverBehavior: opts.popoverBehavior }),
    useFocusTracker(context, { onFocusChange: opts.onFocusChange }),
  ];
  
  // Trigger action: click
  const clickInteractions = [
    useClick(context, {
      enabled: opts.triggerAction === 'click',
      toggle: true,
      keyboardHandlers: opts.keyboardInteractions === 'default',
    }),
    useDismiss(context, { enabled: opts.triggerAction === 'click' }),
  ];
  
  // Trigger action: focus
  const focusInteractions = [
    useFocus(context, {
      enabled: opts.triggerAction === 'focus',
      // Trigger even when a focus is caused that is not `:focus-visible`. For instance, clicking on a button.
      visibleOnly: false,
    }),
  ];
  
  // Trigger action: focus-interactive
  const focusInteractiveInteractions = [
    useFocusInteractive(context, { enabled: opts.triggerAction === 'focus-interactive' }),
  ];
  
  // Trigger action: combobox
  const comboBoxInteractions = [
    useComboBoxInteraction(context, {
      enabled: opts.triggerAction === 'combobox',
      popoverBehavior: opts.popoverBehavior,
    }),
  ];
  
  // Trigger action: hover
  const { delay: groupDelay } = useDelayGroup(context, { enabled: opts.triggerAction === 'hover' });
  const delay = opts.hasDelayGroup ? groupDelay : {
    open: 500/*ms*/, // Fallback time to open after if the cursor never "rests"
    close: 200/*ms*/, // Allows the user to move the cursor from anchor to floating element without closing
  };
  const hoverInteractions = [
    useFocus(context, { enabled: opts.triggerAction === 'hover' }),
    useHover(context, {
      enabled: opts.triggerAction === 'hover',
      restMs: 50/*ms*/, // User's cursor must be at rest before triggering
      delay,
    }),
  ];
  
  if (opts.triggerAction === 'click') { interactions.push(...clickInteractions); }
  if (opts.triggerAction === 'focus') { interactions.push(...focusInteractions); }
  if (opts.triggerAction === 'focus-interactive') { interactions.push(...focusInteractiveInteractions); }
  if (opts.triggerAction === 'combobox') { interactions.push(...comboBoxInteractions); }
  if (opts.triggerAction === 'hover') { interactions.push(...hoverInteractions); }
  
  // Note: the array that is passed to `useInteractions()` will internally be passed as `useMemo` deps. Take care
  // to memoize anything we pass in here.
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    ...interactions,
    ...opts.floatingUiInteractions(context),
    
    // Support React 19 style `ref` prop out of the box rather than requiring them to be separate
    // XXX this doesn't work because the `ref` prop doesn't get merged properly in `useInteractions`
    // {
    //   reference: { ref: el => { refs.setReference(el); } },
    //   floating: { ref: el => { refs.setFloating(el); } },
    // },
  ]);
  
  
  // Keep the tooltip mounted for a little while after close to allow exit animations to occur
  const { isMounted } = useTransitionStatus(context, { duration: { open: 0, close: 500 } });
  
  return {
    context,
    isOpen: context.open,
    requestOpenChange,
    isMounted,
    refs,
    placement,
    floatingStyles,
    getReferenceProps,
    getFloatingProps,
    getItemProps,
  };
};


// Derived from:
// https://github.com/floating-ui/floating-ui/blob/master/packages/react/src/components/FloatingArrow.tsx
type FloatingElementArrowOptions = {
  context: FloatingContext,
  // Forces a static offset over dynamic positioning under a certain condition.
  staticOffset?: string | number | null;
};
type FloatingElementArrowResult = null | {
  side: Side,
  arrowX: undefined | number | string,
  arrowY: undefined | number | string,
};
export const useFloatingElementArrow = (options: FloatingElementArrowOptions): FloatingElementArrowResult => {
  const {
    context: {
      placement,
      elements: { floating },
      middlewareData: { arrow },
    },
    staticOffset,
  } = options;
  
  if (!floating) { return null; }
  
  const [tooltopSide, _tooltipAlignment] = placement.split('-') as [Side, Alignment];
  // const isVerticalSide = side === 'top' || side === 'bottom';
  // 
  // const isRTL = platform.isRTL(floating);
  // const yOffsetProp = staticOffset && alignment === 'end' ? 'bottom' : 'top';
  // let xOffsetProp = staticOffset && alignment === 'end' ? 'right' : 'left';
  // if (staticOffset && isRTL) {
  //   xOffsetProp = alignment === 'end' ? 'left' : 'right';
  // }
  
  const invertSide = (side: Side) => {
    switch (side) {
      case 'top': return 'bottom';
      case 'bottom': return 'top';
      case 'left': return 'right';
      case 'right': return 'left';
      default: return side;
    }
  };
  
  return {
    side: invertSide(tooltopSide),
    arrowX: staticOffset || (typeof arrow?.x === 'number' ? `${arrow.x}px` : undefined),
    arrowY: staticOffset || (typeof arrow?.y === 'number' ? `${arrow.y}px` : undefined),
  };
};
