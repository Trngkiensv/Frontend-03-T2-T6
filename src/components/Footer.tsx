import { useEffect, useState } from "react";
import {
  SETTINGS_UPDATED_EVENT,
  getCachedStoreSettings,
  getStoreSettings,
  type StoreSettingsData,
} from "../services/settingsService";

export default function Footer() {
    const [settings, setSettings] = useState<StoreSettingsData>(getCachedStoreSettings);

    useEffect(() => {
        let active = true;
        void getStoreSettings().then((res) => {
            if (active) setSettings(res.settings);
        });
        const syncSettings = () => setSettings(getCachedStoreSettings());
        window.addEventListener(SETTINGS_UPDATED_EVENT, syncSettings);
        return () => {
            active = false;
            window.removeEventListener(SETTINGS_UPDATED_EVENT, syncSettings);
        };
    }, []);

    return (
        <footer className="bg-dark text-light mt-auto">
            <div className="container py-4">
                <div className="row g-4">
                    <div className="col-12 col-md-4">
                        <h2 className="h5 text-light mb-3">{settings.storeName}</h2>
                        <p className="small mb-2">
                            Địa chỉ: {settings.address}
                        </p>
                        <p className="small mb-2">Điện thoại: {settings.hotline}</p>
                        {settings.email && (
                            <p className="small mb-0">Email: {settings.email}</p>
                        )}
                    </div>
                    <div className="col-12 col-md-4">
                        <h3 className="h6 mb-3">Mạng xã hội</h3>
                        <div className="d-flex flex-wrap gap-2">
                            <a
                                href={settings.facebookUrl || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-outline-light btn-sm"
                            >
                                Facebook
                            </a>
                            <a
                                href={settings.instagramUrl || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-outline-light btn-sm"
                            >
                                Instagram
                            </a>
                            <a
                                href={settings.tiktokUrl || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-outline-light btn-sm"
                            >
                                TikTok
                            </a>
                        </div>
                    </div>
                    <div className="col-12 col-md-4">
                        <h3 className="h6 mb-3">Chính sách</h3>
                        <div className="d-flex flex-column align-items-start gap-2">
                            <button
                                type="button"
                                className="btn btn-link text-light text-decoration-none p-0"
                            >
                                Chính sách đổi trả
                            </button>
                            <button
                                type="button"
                                className="btn btn-link text-light text-decoration-none p-0"
                            >
                                Chính sách bảo hành
                            </button>
                            <button
                                type="button"
                                className="btn btn-link text-light text-decoration-none p-0"
                            >
                                Chính sách bảo mật
                            </button>
                        </div>
                    </div>
                </div>
                <div className="border-top border-secondary mt-4 pt-3 text-center">
                    <p className="small mb-0">
                        © {new Date().getFullYear()} {settings.storeName}
                    </p>
                </div>
            </div>
        </footer>
    );
}
