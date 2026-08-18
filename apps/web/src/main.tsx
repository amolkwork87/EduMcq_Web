 import { StrictMode } from 'react'
 import { createRoot } from 'react-dom/client'
 import { PrimeReactProvider } from 'primereact/api'
 import 'primeicons/primeicons.css'
// import './index.css'
import App from './components/Auth/App.tsx'

// createRoot(document.getElementById('root')!).render(
//   <StrictMode>

//     <PrimeReactProvider>
//       <App />
//     </PrimeReactProvider>
//   </StrictMode>,
// )

import { GoogleOAuthProvider } from '@react-oauth/google';
import { MsalProvider } from '@azure/msal-react';
import { PublicClientApplication } from '@azure/msal-browser';
//import { msalConfig } from './authConfig'; // create this file

//const msalInstance = new PublicClientApplication(msalConfig);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    
      <GoogleOAuthProvider clientId="86800197985-3i1e3sd33l03fgsae79qrppc2o8t4ufh.apps.googleusercontent.com">
        <PrimeReactProvider>
        <App />
        </PrimeReactProvider>
      </GoogleOAuthProvider>
    
  </StrictMode>
);