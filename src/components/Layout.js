import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';

export const Layout = () => {
  return (
    <>
      <Header />
      <Outlet />
      <CartDrawer />
      <Footer />
    </>
  );
};

export default Layout;