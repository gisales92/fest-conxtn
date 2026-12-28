import { csrfFetch } from "./csrf";

// constants
const SET_USER = "session/SET_USER";
const REMOVE_USER = "session/REMOVE_USER";

// selector
export const userSelector = (state) => state.session.user;

const setUser = (user) => ({
  type: SET_USER,
  payload: user,
});

const removeUser = () => ({
  type: REMOVE_USER,
});

const initialState = { user: null };

// csrfFetch throws the Response for any 4xx/5xx status. These thunks expect to
// inspect that response themselves, so hand it back instead of letting it escape
// as an unhandled rejection. Anything else (a network failure) is rethrown.
const fetchOrErrorResponse = async (url, options) => {
  try {
    return await csrfFetch(url, options);
  } catch (err) {
    if (err instanceof Response) return err;
    throw err;
  }
};

export const authenticate = () => async (dispatch) => {
  // a 401 here just means nobody is logged in yet
  const response = await fetchOrErrorResponse("/api/auth/session", {
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (response.ok) {
    const data = await response.json();
    if (data.errors) {
      return;
    }

    dispatch(setUser(data));
  }
};

export const login = (credential, password) => async (dispatch) => {
  let email = null;
  // checking to see if our credential is an email, if it is, convert to lowercase
  if (
    /^([a-zA-Z0-9_\-.]+)@([a-zA-Z0-9_\-.]+)\.([a-zA-Z]{2,5})$/.test(
      credential
    )
  ) {
    email = credential.toLowerCase();
  }
  let login = null;
  email ? login = email : login = credential;
  const response = await fetchOrErrorResponse("/api/auth/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      credential: login,
      password,
    }),
  });

  if (response.ok) {
    const data = await response.json();
    dispatch(setUser(data));
    return data;
  } else if (response.status < 500) {
    const data = await response.json();
    if (data.message) {
      return data;
    }
  } else {
    return ["An error occurred. Please try again."];
  }
};

export const logout = () => async (dispatch) => {
  const response = await csrfFetch("/api/auth/logout", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (response.ok) {
    dispatch(removeUser());
  }
};

export const signUp =
  (firstName, lastName, username, email, password) => async (dispatch) => {
    const response = await fetchOrErrorResponse("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        firstName,
        lastName,
        username,
        email,
        password,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      dispatch(setUser(data));
      return null;
    } else if (response.status < 500) {
      const data = await response.json();
      if (data.errors) {
        return data;
      }
    } else {
      return ["An error occurred. Please try again."];
    }
  };

export default function reducer(state = initialState, action) {
  switch (action.type) {
    case SET_USER:
      return { user: action.payload };
    case REMOVE_USER:
      return { user: null };
    default:
      return state;
  }
}
