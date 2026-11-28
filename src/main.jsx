import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import './index.css';

const GOOGLE_CLIENT_ID = '898478195328-dbldljqfvef0nbc1kfg1thso46iuqi23.apps.googleusercontent.com';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <AppProvider>
                <App />
            </AppProvider>
        </GoogleOAuthProvider>
    </React.StrictMode>
);
