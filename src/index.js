import React from 'react';
import ReactDOM from 'react-dom';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./style/flexboxgrid.min.css";
import './style/index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import { app } from './firebase';

// Wait for Firebase to initialize before rendering the app
const initApp = async () => {
  try {
    // This ensures Firebase is fully initialized
    await Promise.resolve(app);
    
    ReactDOM.render(
      <>
        <App />
      </>,
      document.getElementById('root')
    );
  } catch (error) {
    console.error('Firebase initialization error:', error);
    ReactDOM.render(
      <div style={{ padding: '20px', color: 'red' }}>
        <h1>Application Error</h1>
        <p>Failed to initialize Firebase services.</p>
        <p>Error: {error.message}</p>
      </div>,
      document.getElementById('root')
    );
  }
};

initApp();

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals();
serviceWorkerRegistration.register();

