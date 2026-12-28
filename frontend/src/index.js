import React from "react";
import ReactDOM from "react-dom";
import { Provider } from "react-redux";
import "./styles/index.css";
import App from "./App";
import configureStore from "./store";
import { restoreCSRF } from "./store/csrf";

const store = configureStore();

const renderApp = () =>
  ReactDOM.render(
    <React.StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </React.StrictMode>,
    document.getElementById("root")
  );

if (process.env.NODE_ENV !== "production") {
  // In development nothing has set the CSRF cookies yet. Fetch them before the
  // app renders: the app's own first requests would otherwise race this one, and
  // the token could end up paired with a different secret.
  restoreCSRF()
    .catch(() => {})
    .then(renderApp);
} else {
  renderApp();
}
