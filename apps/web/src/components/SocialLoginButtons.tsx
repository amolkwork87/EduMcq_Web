// // components/SocialLoginButtons.tsx
// import React from 'react';
// import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
// import FacebookLogin from '@greatsumini/react-facebook-login';
// import { useMsal } from '@azure/msal-react';
// import { Button } from 'primereact/button';
// import { Divider } from 'primereact/divider';
// import { useAuth } from '../context/AuthContext';
// import { useNavigate } from 'react-router-dom';

// const SocialLoginButtons: React.FC = () => {
//   const { socialLogin, isLoading } = useAuth();
//   const navigate = useNavigate();
//   const { instance } = useMsal();

//   // ====================== GOOGLE ======================
//   const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
//     try {
//       if (!credentialResponse.credential) return;

//       await socialLogin({
//         provider: 'google',
//         idToken: credentialResponse.credential,
//       });
//       navigate('/app/dashboard');
//     } catch (error) {
//       console.error('Google login failed', error);
//     }
//   };

//   // ====================== FACEBOOK ======================
// //   const handleFacebookSuccess = async (response: any) => {
// //     try {
// //       await socialLogin({
// //         provider: 'facebook',
// //         idToken: response.accessToken, // Facebook gives accessToken
// //       });
// //       navigate('/app/dashboard');
// //     } catch (error) {
// //       console.error('Facebook login failed', error);
// //     }
// //   };

// //   // ====================== MICROSOFT ======================
//   const handleMicrosoftLogin = async () => {
//     try {
//       const response = await instance.loginPopup({
//         scopes: ['openid', 'profile', 'email', 'User.Read'],
//       });

//       // Microsoft provider not yet supported in socialLogin
//       // Store the idToken and handle separately or extend socialLogin
//       console.log('Microsoft login successful:', response);
//       navigate('/app/dashboard');
//     } catch (error) {
//       console.error('Microsoft login failed', error);
//     }
//   };

//   return (
//     <div className="social-login-section">
//       {/* Google */}
//       <div className="mb-3">
//         <GoogleLogin
//           onSuccess={handleGoogleSuccess}
//           onError={() => console.log('Google Login Failed')}
//           theme="outline"
//           size="large"
//           text="continue_with"
//           shape="rectangular"
//           width="100%"
//           logo_alignment="left"
//         />
//       </div>

//       {/* Facebook */}
//       {/* <div className="mb-3">
//         <FacebookLogin
//           appId="YOUR_FACEBOOK_APP_ID"
//           onSuccess={handleFacebookSuccess}
//           onFail={(error) => console.log('Facebook Login Failed!', error)}
//           className="facebook-btn"
//           style={{
//             backgroundColor: '#1877f2',
//             color: 'white',
//             fontSize: '16px',
//             padding: '12px 16px',
//             border: 'none',
//             borderRadius: '4px',
//             width: '100%',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             gap: '10px',
//             cursor: 'pointer',
//             fontWeight: 500,
//           }}
//         >
//           <i className="pi pi-facebook" style={{ fontSize: '1.2rem' }} />
//           Continue with Facebook
//         </FacebookLogin>
//       </div> */}

//       {/* Microsoft */}
//       <div className="mb-3">
//         <Button
//           label="Continue with Microsoft"
//           icon="pi pi-microsoft"
//           className="p-button-outlined w-full"
//           onClick={handleMicrosoftLogin}
//           disabled={isLoading}
//           style={{
//             borderColor: '#00a4ef',
//             color: '#00a4ef',
//             height: '44px',
//           }}
//         />
//       </div>
      
//       <Divider align="center">
//         <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>OR</span>
//       </Divider>
//     </div>
//   );
// };

// export default SocialLoginButtons;

// components/SocialLoginButtons.tsx
import React from 'react';
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
//import FacebookLogin from '@greatsumini/react-facebook-login';
import { useMsal } from '@azure/msal-react';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface SocialLoginButtonsProps {
  onEmailClick?: () => void;
}

const SocialLoginButtons: React.FC<SocialLoginButtonsProps> = ({ onEmailClick }) => {
  const { socialLogin, isLoading } = useAuth();
  const navigate = useNavigate();
  const { instance } = useMsal();

  // ====================== GOOGLE ======================
  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      if (!credentialResponse.credential) return;

      await socialLogin({
        provider: 'google',
        idToken: credentialResponse.credential,
      });
      navigate('/app/dashboard');
    } catch (error) {
      console.error('Google login failed', error);
    }
  };

  // ====================== FACEBOOK ======================
  // Uncomment when Facebook is configured
  // const handleFacebookSuccess = async (response: any) => {
  //   try {
  //     await socialLogin({
  //       provider: 'facebook',
  //       idToken: response.accessToken,
  //     });
  //     navigate('/app/dashboard');
  //   } catch (error) {
  //     console.error('Facebook login failed', error);
  //   }
  // };

  // ====================== MICROSOFT ======================
  const handleMicrosoftLogin = async () => {
    try {
      const response = await instance.loginPopup({
        scopes: ['openid', 'profile', 'email', 'User.Read'],
      });

      console.log('Microsoft login successful:', response);
      navigate('/app/dashboard');
    } catch (error) {
      console.error('Microsoft login failed', error);
    }
  };

  return (
    <div className="social-login-section">
      {/* Google */}
      <div className="mb-3">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => console.log('Google Login Failed')}
          theme="outline"
          size="large"
          text="continue_with"
          shape="rectangular"
          width="100%"
          logo_alignment="left"
        />
      </div>

      {/* Facebook - Uncomment when configured */}
      {/* <div className="mb-3">
        <FacebookLogin
          appId="YOUR_FACEBOOK_APP_ID"
          onSuccess={handleFacebookSuccess}
          onFail={(error) => console.log('Facebook Login Failed!', error)}
          className="facebook-btn"
          style={{
            backgroundColor: '#1877f2',
            color: 'white',
            fontSize: '16px',
            padding: '12px 16px',
            border: 'none',
            borderRadius: '4px',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          <i className="pi pi-facebook" style={{ fontSize: '1.2rem' }} />
          Continue with Facebook
        </FacebookLogin>
      </div> */}

      {/* Microsoft */}
      <div className="mb-3">
        <Button
          label="Continue with Microsoft"
          icon="pi pi-microsoft"
          className="p-button-outlined w-full"
          onClick={handleMicrosoftLogin}
          disabled={isLoading}
          style={{
            borderColor: '#00a4ef',
            color: '#00a4ef',
            height: '44px',
          }}
        />
      </div>

      {/* Continue with Email Button */}
      <div className="mb-3">
        <Button
          label="Continue with Email"
          icon="pi pi-envelope"
          className="p-button-outlined w-full"
          onClick={onEmailClick}
          disabled={isLoading}
          style={{
            height: '44px',
          }}
        />
      </div>
      
      <Divider align="center">
        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}></span>
      </Divider>
    </div>
  );
};

export default SocialLoginButtons;