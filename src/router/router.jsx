import React from "react";
import { createBrowserRouter } from "react-router";
import RootLayout from "../Root/RootLayout";
import Home from "../Component/Home/Home";
import Register from "../Register/Register";
import Login from "../Login/Login";
import CheckList from "../Component/CheckList/CheckList";

const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: "login",
        Component: Login,
      },
      {
        path: "register",
        Component: Register,
      },
      {
        path: "checklist",
        Component: CheckList,
      },
    ],
  },
]);

export default router;
