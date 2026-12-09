import { useEffect, useState } from 'react';

export const USER_QUERY_PARAM = 'user';
export const DEFAULT_USERNAME = '14BryanEspinoza';

const readUsername = (): string => {
  const value = new URLSearchParams(window.location.search).get(
    USER_QUERY_PARAM,
  );

  return value !== null && value.trim() !== '' ? value : DEFAULT_USERNAME;
};

export const useUsernameQuery = (): [string, (value: string) => void] => {
  const [username, setUsername] = useState(readUsername);

  useEffect(() => {
    const url = new URL(window.location.href);

    if (username.trim() !== '') {
      url.searchParams.set(USER_QUERY_PARAM, username);
    } else {
      url.searchParams.delete(USER_QUERY_PARAM);
    }

    window.history.replaceState(null, '', url);
  }, [username]);

  useEffect(() => {
    const handlePopState = () => {
      setUsername(readUsername());
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  return [username, setUsername];
};
