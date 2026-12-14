import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { Provider } from "react-redux";
import toolkitStore from "./redux/index";
import "antd/dist/reset.css";
import axios from "axios";

// Remove the old Redux Persist data that may contain a previously saved JWT.


const root = ReactDOM.createRoot(document.getElementById("root"));

axios.defaults.baseURL = process.env.REACT_APP_API_BASE_URL;

root.render(
  <Provider store={toolkitStore}>
    <App />
  </Provider>
);

reportWebVitals();
