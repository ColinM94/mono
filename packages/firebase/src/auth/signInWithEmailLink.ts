import { isSignInWithEmailLink, signInWithEmailLink as signIn } from 'firebase/auth';
import { handleApiResponseError } from '@mono/shared/utils';
import type { ApiResponse } from '@mono/shared/types';

import { getAuth } from '../config.ts';

let pending: Promise<ApiResponse<{ handled: boolean }>> | null = null;

/**
 * Completes an email-link sign-in if the current URL is a sign-in link.
 * Safe to call more than once (e.g. React StrictMode): the link is only consumed once.
 */
export const signInWithEmailLink = (): Promise<ApiResponse<{ handled: boolean }>> => {
  pending ??= completeSignIn();
  return pending;
};

const completeSignIn = async (): Promise<ApiResponse<{ handled: boolean }>> => {
  const href = window.location.href;

  if (!isSignInWithEmailLink(getAuth(), href)) {
    return { ok: true, data: { handled: false } };
  }

  // Strip the one-time code from the address bar so a reload or bookmark doesn't reuse it.
  window.history.replaceState(null, '', window.location.pathname);

  try {
    let email = window.localStorage.getItem('emailForSignIn');

    if (!email) {
      // Link opened on a different device/browser than the one that requested it.
      email = window.prompt('Please confirm your email address to finish signing in');
    }

    if (!email) throw new Error('An email address is needed to finish signing in');

    await signIn(getAuth(), email, href);

    window.localStorage.removeItem('emailForSignIn');

    return { ok: true, data: { handled: true } };
  } catch (error) {
    return handleApiResponseError({
      error,
      description: 'Something went wrong',
    });
  }
};
