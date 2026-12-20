import { GoogleAuthProvider, signInWithPopup, type UserCredential } from 'firebase/auth';
import { handleApiResponseError } from '@mono/shared/utils';
import type { ApiResponse } from '@mono/shared/types';

import { getAuth } from '../config.ts';

export const signInWithGoogle = async (): Promise<ApiResponse<{ user: UserCredential }>> => {
  try {
    const user = await signInWithPopup(getAuth(), new GoogleAuthProvider());

    return {
      ok: true,
      data: {
        user,
      },
    };
  } catch (error) {
    return handleApiResponseError({
      error,
    });
  }
};
