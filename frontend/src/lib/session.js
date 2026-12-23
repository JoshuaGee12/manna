import axios from "axios";
import { useEffect, useState } from "react";
import { forgetLastChoices } from "./lastChoices";

const API = "/api/auth";

export const GOOGLE_LOGIN_URL = `${API}/google`;

export const fetchGoogleEnabled = async () => {
  try {
    const res = await axios.get(`${API}/options`);
    return res.data.google === true;
  } catch {
    return false;
  }
};

// Send the login cookie with every request to the backend.
axios.defaults.withCredentials = true;

export const LOADING = "loading";
export const SIGNED_IN = "signed-in";
export const SIGNED_OUT = "signed-out";
export const OFFLINE = "offline";

const fetchSession = async () => {
  try {
    const res = await axios.get(`${API}/me`);
    return { status: SIGNED_IN, ...res.data };
  } catch (error) {
    return { status: error.response?.status === 401 ? SIGNED_OUT : OFFLINE };
  }
};

export function useSession() {
  const [session, setSession] = useState({ status: LOADING });

  useEffect(() => {
    let active = true;
    fetchSession().then((next) => active && setSession(next));

    // Any request can find out that the login has expired.
    const interceptor = axios.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401) setSession({ status: SIGNED_OUT });
      return Promise.reject(error);
    });

    return () => {
      active = false;
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  const retry = async () => {
    setSession({ status: LOADING });
    setSession(await fetchSession());
  };

  const signIn = async (email, password) => {
    const res = await axios.post(`${API}/login`, { email, password });
    setSession({ status: SIGNED_IN, ...res.data });
  };

  const signOut = async () => {
    await axios.post(`${API}/logout`);
    forgetLastChoices();
    setSession({ status: SIGNED_OUT });
  };

  return { ...session, retry, signIn, signOut };
}
