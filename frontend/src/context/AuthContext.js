import { createContext } from 'react';

const AuthContext = createContext({
  user: null,
  token: null,
  setAuthInfo: () => {}
});

export default AuthContext;
