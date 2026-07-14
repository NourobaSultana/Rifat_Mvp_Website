import React from "react";
import Home from "../Component/Home/Home";
import { Outlet } from "react-router";

const RootLayout = () => {
  return (
    <div>
      <Outlet></Outlet>
    </div>
  );
};

export default RootLayout;
