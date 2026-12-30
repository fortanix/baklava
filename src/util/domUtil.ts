/* Copyright (c) Fortanix, Inc.
|* This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of
|* the MPL was not distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/. */

//
// Utilities
//

/** A safe version of `element.matches()` that doesn't throw for non-supported selectors. */
const elementMatchesSafe = (element: Element, selector: string): boolean => {
  try {
    return element.matches(selector);
  } catch {
    return false; // pseudo-class not supported by this browser
  }
};

/** The parsed tabindex attribute, or null if it is missing or invalid. */
const explicitTabIndex = (element: Element): null | number => {
  const value = Number.parseInt(element.getAttribute('tabindex') ?? '', 10);
  return Number.isNaN(value) ? null : value;
};

const isInTopLayer = (element: Element): boolean =>
  [':popover-open', ':modal', ':fullscreen'].some(sel => elementMatchesSafe(element, sel));


//
// Focusable
//

/** Selectors for elements that are natively focusable by default (i.e. ignoring author controls like `[tabindex]`). */
const selectorsNativelyFocusable = [
  'a[href]',
  'button',
  'input:not([type="hidden" i])',
  'select',
  'textarea',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'details > summary:first-of-type',
  '[contenteditable]:not([contenteditable="false" i])',
].join(',');
const selectorsNonInteractive = [
  '[inert]',
  '[hidden]',
  '[popover]:not(:popover-open)',
  'dialog:not([open], [popover])',
  'details:not([open]) > :not(summary:first-of-type)',
].join(',');

type FocusableOptions = {
  /** Whether we should only include focusable elements that are reachable through tab order. Default: `true`. */
  tabOrderOnly?: undefined | boolean,
  
  /** Whether to attempt to detect visibility/inertness through CSS (note: may be inaccurate). Default: `true`. */
  checkInteractivity?: undefined | boolean,
};

/**
 * Check if the given element is focusable.
 */
export const isElementFocusable = (element: HTMLElement, options: FocusableOptions = {}): boolean => {
  const { tabOrderOnly = true, checkInteractivity = true } = options;
  
  const isInteractive = checkInteractivity === false
    ? true
    : element.closest('[inert]') === null && element.checkVisibility({ visibilityProperty: true });
  
  const tabIndex = explicitTabIndex(element);
  return (tabIndex !== null || element.matches(selectorsNativelyFocusable))
    && (!tabOrderOnly || tabIndex === null || tabIndex >= 0)
    && !element.matches(':disabled')
    && isInteractive;
};

const focusableSelector = (options: FocusableOptions = {}): string => {
  const { tabOrderOnly = true, checkInteractivity = true } = options;
  const exclude = tabOrderOnly ? ':not([tabindex^="-"])' : '';
  const excludeNonInteractive = checkInteractivity
    ? `:not(:is(${selectorsNonInteractive}), :is(${selectorsNonInteractive}) *)`
      // An open modal dialog makes everything outside of it inert
      + ':not(:root:has(dialog:modal) :not(dialog:modal, dialog:modal *))'
    : '';
  return `:is(${selectorsNativelyFocusable}, [tabindex]):not(:disabled)${exclude}${excludeNonInteractive}`;
};

/**
 * Query all elements within the given parent that are focusable.
 * 
 * Note: this function has several limitations, for example it cannot detect in all cases when elements are invisible
 * or inert. Use `isElementFocusable` on each element for a more accurate but less efficient operation.
 */
export const queryFocusableElements = (parent: HTMLElement, options: FocusableOptions = {}): Array<HTMLElement> =>
  Array.from(parent.querySelectorAll(focusableSelector(options)));


//
// Focus group
// See: https://open-ui.org/components/scoped-focusgroup.explainer/
//

const focusGroupBehaviors = new Set([
  'toolbar',
  'tablist',
  'radiogroup',
  'listbox',
  'menu',
  'menubar',
]);

const focusGroupTokensOf = (element: Element): Array<string> =>
  (element.getAttribute('focusgroup') ?? '')
    .toLowerCase()
    .split(/[\t\n\f\r ]+/)
    .filter(Boolean);

const definesFocusGroup = (element: Element): boolean => {
  const tokens = focusGroupTokensOf(element);
  return !tokens.includes('none') && tokens.some(t => focusGroupBehaviors.has(t));
};

/** `focusgroup="none"` or a nested focusgroup: both leave the outer scope. */
const leavesFocusGroupScope = (element: Element): boolean =>
  focusGroupTokensOf(element).includes('none') || definesFocusGroup(element);

type FocusGroupItemsOptions = {
  /** Drop items with a negative `tabindex`, which arrow keys cannot move to. */
  arrowReachableOnly?: undefined | boolean,
};

const isExcludedFromFocusGroup = (element: Element): boolean =>
  leavesFocusGroupScope(element) || isInTopLayer(element);

const isFocusGroupItem = (element: Element, arrowReachableOnly: boolean): element is HTMLElement =>
  element instanceof HTMLElement
    && isElementFocusable(element, { tabOrderOnly: arrowReachableOnly });

/** Returns the items of the focusgroup declared on `owner`, in DOM order. */
export const queryFocusGroupItems = (owner: Element, options: FocusGroupItemsOptions = {}): Array<HTMLElement> => {
  const { arrowReachableOnly = false } = options;
  if (!definesFocusGroup(owner)) { return []; }
  
  const items: Array<HTMLElement> = [];
  
  const visit = (parent: Element): void => {
    for (const child of parent.children) {
      if (isExcludedFromFocusGroup(child)) { continue; }
      if (isFocusGroupItem(child, arrowReachableOnly)) items.push(child);
      visit(child);
    }
  };
  
  visit(owner);
  return items;
};

/** Returns the first item in DOM order, stopping as soon as it is found. */
export const queryFocusGroupItemFirst = (owner: Element, options: FocusGroupItemsOptions = {}): null | HTMLElement => {
  const { arrowReachableOnly = false } = options;
  if (!definesFocusGroup(owner)) { return null; }
  
  // Pre-order: an element comes before its descendants.
  const search = (parent: Element): null | HTMLElement => {
    for (let child = parent.firstElementChild; child; child = child.nextElementSibling) {
      if (isExcludedFromFocusGroup(child)) continue;
      if (isFocusGroupItem(child, arrowReachableOnly)) return child;
      const found = search(child);
      if (found) { return found; }
    }
    return null;
  };
  
  return search(owner);
};

/** Returns the last item in DOM order, searching from the end. */
export const queryFocusGroupItemLast = (owner: Element, options: FocusGroupItemsOptions = {}): null | HTMLElement => {
  const { arrowReachableOnly = false } = options;
  if (!definesFocusGroup(owner)) { return null; }
  
  // Reverse pre-order: descendants are checked before the element itself.
  const search = (parent: Element): null | HTMLElement => {
    for (let child = parent.lastElementChild; child; child = child.previousElementSibling) {
      if (isExcludedFromFocusGroup(child)) { continue; }
      const found = search(child);
      if (found) { return found; }
      if (isFocusGroupItem(child, arrowReachableOnly)) { return child; }
    }
    return null;
  };
  
  return search(owner);
};
