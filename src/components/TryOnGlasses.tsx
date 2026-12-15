import { useState } from "react";
import type { ChangeEvent } from "react";
import FaceAnalysis from "./FaceAnalysis";

interface TryOnGlassesProps {
    glassesImage: string;
}

export default function TryOnGlasses({ glassesImage }: TryOnGlassesProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [images, setImages] = useState<string[]>(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("try-on-images") || "[]",
            );
            return Array.isArray(saved) ? saved.slice(0, 3) : [];
        } catch {
            return [];
        }
    });
    function saveImages(newImages: string[]) {
        try {
            localStorage.setItem("try-on-images", JSON.stringify(newImages));
            setImages(newImages);
        } catch {
            alert("Lỗi lưu");
        }
    }

    function handleUpload(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file || images.length >= 3) return;
        if (!file.type.startsWith("image/")) {
            alert("chọn file ảnh.");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                saveImages([...images, reader.result]);
            }
        };
        reader.onerror = () => alert("Không đọc được ảnh.");
        reader.readAsDataURL(file);
    }

    function removeImage(indexToRemove: number) {
        const newImages = [];
        for (let i = 0; i < images.length; i++) {
            if (i !== indexToRemove) {
                newImages.push(images[i]);
            }
        }
        saveImages(newImages);
    }

    return (
        <div>
            <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => setIsOpen(!isOpen)}
            >
                Đeo thử kính
            </button>
            {isOpen && (
                <div className="border rounded p-3 mt-3">
                    <h5>Ảnh của bạn ({images.length}/3)</h5>
                    <input
                        type="file"
                        accept="image/*"
                        className="form-control mb-3"
                        onChange={handleUpload}
                        disabled={images.length >= 3}
                    />
                    <div className="d-flex flex-wrap gap-3">
                        {images.map((image, index) => (
                            <div key={image} style={{ width: 200 }}>
                                <img
                                    src={image}
                                    className="img-fluid rounded border"
                                />
                                <button
                                    type="button"
                                    className="btn btn-danger btn-sm mt-2"
                                    onClick={() => removeImage(index)}
                                >
                                    Xóa ảnh
                                </button>
                                <FaceAnalysis
                                    key={glassesImage}
                                    image={image}
                                    glassesImage={glassesImage}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
