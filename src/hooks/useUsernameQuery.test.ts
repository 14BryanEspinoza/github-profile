import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_USERNAME,
  USER_QUERY_PARAM,
  useUsernameQuery,
} from '@/hooks/useUsernameQuery';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('useUsernameQuery', () => {
  it('falls back to the default username when the query is missing', () => {
    const { result } = renderHook(() => useUsernameQuery());

    expect(result.current[0]).toBe(DEFAULT_USERNAME);
  });

  it('reads the username from the query string', () => {
    window.history.replaceState(null, '', `/?${USER_QUERY_PARAM}=octocat`);

    const { result } = renderHook(() => useUsernameQuery());

    expect(result.current[0]).toBe('octocat');
  });

  it('writes the username to the query string', () => {
    const { result } = renderHook(() => useUsernameQuery());

    act(() => {
      result.current[1]('newuser');
    });

    const params = new URLSearchParams(window.location.search);

    expect(params.get(USER_QUERY_PARAM)).toBe('newuser');
  });

  it('removes the parameter when the username is cleared', () => {
    const { result } = renderHook(() => useUsernameQuery());

    act(() => {
      result.current[1]('');
    });

    const params = new URLSearchParams(window.location.search);

    expect(params.get(USER_QUERY_PARAM)).toBeNull();
  });

  it('updates the username on popstate', () => {
    const { result } = renderHook(() => useUsernameQuery());

    act(() => {
      window.history.replaceState(null, '', `/?${USER_QUERY_PARAM}=backuser`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(result.current[0]).toBe('backuser');
  });
});
