import { createSlice } from "@reduxjs/toolkit";

const TOKEN_KEY = "userToken";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: localStorage.getItem(TOKEN_KEY),
  },
  reducers: {
    tokenSet(state, action) {
      state.token = action.payload;
    },
    tokenCleared(state) {
      state.token = null;
    },
  },
});
export const { tokenSet, tokenCleared } = authSlice.actions;//! reducers
//! The two arrows mean a function that returns another function. Calling login("eyJ...") doesn't run anything yet. It just returns the below inner function
/**
 * 
 * (dispatch) => {
  localStorage.setItem("userToken", "eyJ...");
  dispatch(tokenSet("eyJ..."));
}} 
  //!  A function like this, returned to be run later, is called a thunk.
  //!  dispatch(the above funtion) : thunk middleware runs it
  //! Normally dispatch expects a plain action object like { type: "...", payload: ... }, not a function. It works here because configureStore in store.js automatically adds redux-thunk middleware. The middleware checks what was dispatched:
    //? A function? It calls it, passing in dispatch. ← this is our case
    //? A plain object? It passes it straight to the reducers. 
  //! so now inner function runs 
 */
export const login = (token) => (dispatch) => {
  localStorage.setItem(TOKEN_KEY, token);
  dispatch(tokenSet(token));
};
/**
    //! Inside the thunk: dispatch(tokenSet(token))
    //! tokenSet is an "action creator" that createSlice generated for you. Calling it returns a plain object:
    //! tokenSet("eyJ...")
    //! → action : { type: "auth/tokenSet", payload: "eyJ..." } --->  here in type auth is the "name" inside authSlice,tokenSet() is the reducer
    //! tokenSet() reducer updates state
    tokenSet(state, action) {
      state.token = action.payload;
       },
    //! state is the auth part of the store, { token: null } before login.
    //! action.payload is the token.
    //! Before --> { auth: { token: null } }
    //! After  --> { auth: { token: "eyJ..." } }
 * 
 */
export const logout = () => (dispatch) => {
  localStorage.removeItem(TOKEN_KEY);
  dispatch(tokenCleared());
};


export const selectToken = (state) => state.auth.token;
export const selectIsLoggedIn = (state) => Boolean(state.auth.token);

export default authSlice.reducer;

/**
 *  
  //!    useSelector connects a component to the Redux store, but it doesn't know which piece of state you want. The store could    hold auth, jobs, a theme and more. You tell it by passing a function that picks the piece you need. That function is the selector.
  //! const isLoggedIn = useSelector(selectIsLoggedIn);
  //! What useSelector does with it:
          //! It gets the whole store state: { auth: { token: "eyJ..." } }
          //! It calls your function with that state: selectIsLoggedIn(state)
          //! Your function returns Boolean(state.auth.token), which is true or false
          //! That value is put in isLoggedIn
          //! It subscribes the component: whenever the store changes, it runs your selector again, and if the result changed, the component re-renders
 */
/**
    //! useDispatch is the other half of useSelector
    //! useSelector reads data from the store.
    //! useDispatch sends changes to the store.
    //! A component can't change Redux state directly. It has to send a message saying what happened, and that message is called an action. useDispatch gives you the function that sends it.
    //! const dispatch = useDispatch();
    //! dispatch is the store's own dispatch function. Calling it is the only way to update Redux state. The store you created in store.js has it built in, and useDispatch gets it for you from the <Provider store={store}> in App.jsx.
 */