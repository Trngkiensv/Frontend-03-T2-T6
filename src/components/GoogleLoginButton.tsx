import { useEffect, useRef, useState } from "react";

interface GoogleProfile {
  id: string;
  email: string;
  fullName: string;
}

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        element: HTMLElement,
        options: { theme: string; size: string; width: number }
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

interface GoogleLoginButtonProps {
  onLogin: (profile: GoogleProfile) => Promise<void>;
}

function readGoogleProfile(credential: string): GoogleProfile {
  const payload = credential.split(".")[1];
  if (!payload) {
    throw new Error("Không đọc được thông tin đăng nhập Google");
  }

  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const json = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  const profile = JSON.parse(json) as {
    sub?: string;
    email?: string;
    name?: string;
    email_verified?: boolean;
  };

  if (
    !profile.sub ||
    !profile.email ||
    !profile.email_verified ||
    !profile.name
  ) {
    throw new Error("Tài khoản Google chưa xác thực email");
  }

  return {
    id: profile.sub,
    email: profile.email,
    fullName: profile.name,
  };
}

export default function GoogleLoginButton({
  onLogin,
}: GoogleLoginButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !buttonRef.current) {
      return;
    }

    let active = true;
    const renderGoogleButton = () => {
      if (!active || !buttonRef.current || !window.google) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          try {
            setErrorMessage("");
            void onLogin(readGoogleProfile(response.credential)).catch(
              (error: unknown) => {
                setErrorMessage(
                  error instanceof Error
                    ? error.message
                    : "Đăng nhập Google không thành công"
                );
              }
            );
          } catch (error) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Đăng nhập Google không thành công"
            );
          }
        },
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (window.google) {
      renderGoogleButton();
    } else if (existingScript) {
      existingScript.addEventListener("load", renderGoogleButton);
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = renderGoogleButton;
      script.onerror = () =>
        setErrorMessage("Không tải được dịch vụ đăng nhập Google");
      document.head.appendChild(script);
    }

    return () => {
      active = false;
      existingScript?.removeEventListener("load", renderGoogleButton);
    };
  }, [clientId, onLogin]);

  if (!clientId) {
    return (
      <p className="small text-muted text-center mb-0">
        Đăng nhập Google cần cấu hình <code>VITE_GOOGLE_CLIENT_ID</code>.
      </p>
    );
  }

  return (
    <div className="d-flex flex-column align-items-center gap-2">
      <div ref={buttonRef} />
      {errorMessage && (
        <div className="alert alert-danger py-2 w-100" role="alert">
          {errorMessage}
        </div>
      )}
      <small className="text-muted text-center">
        Đăng nhập Google chỉ dùng cho bản demo; không có backend xác minh token.
      </small>
    </div>
  );
}
