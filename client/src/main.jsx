import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.jsx";
import { AuthProvider } from "./AuthContext.jsx";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/lora";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
	<GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
		<BrowserRouter>
			<AuthProvider>
				<App />
			</AuthProvider>
		</BrowserRouter>
	</GoogleOAuthProvider>,
);
