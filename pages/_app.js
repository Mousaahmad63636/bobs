import '../styles/globals.css';
import Head from 'next/head';
import { AuthProvider } from '../contexts/AuthContext';
import { CartProvider } from '../context/CartContext';
import { SettingsProvider } from '../context/SettingsContext';
import { reportWebVitals } from '../utils/performance';

export default function App({ Component, pageProps }) {
  // Service worker registration removed - not needed for this app

  return (
    <AuthProvider>
      <SettingsProvider settings={pageProps.settings}>
      <CartProvider>
      <Head>
        <title> Menu</title>
        <meta name="description" content="Digital menu for   restaurant" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#000000" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/favicon.ico" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content=" " />
      </Head>
      <Component {...pageProps} />
      </CartProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}

// Export reportWebVitals for Next.js to use
export { reportWebVitals };
