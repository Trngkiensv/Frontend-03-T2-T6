import { useState } from "react";
import type { ChangeEvent } from "react";

export default function TryOnGlasses() {
    const [isOpen, setIsOpen] = useState(false);
    const [images, setImages] = useState<string[]>(
        JSON.parse(localStorage.getItem("try-on-images") || "[]")
    );

    function saveImages(newImages: string[]) {
        setImages(newImages);
        localStorage.setItem(
            "try-on-images",
            JSON.stringify(newImages)
        );
    }

    function handleUpload(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (images.length >= 3) {
            alert("Chỉ được tải tối đa 3 ảnh");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const image = reader.result;

            if (typeof image === "string") {
                saveImages([...images, image]);
            }
        };

        reader.readAsDataURL(file);
        event.target.value = "";
    }

    function removeImage(index: number) {
        const newImages = images.filter((_, i) => i !== index);
        saveImages(newImages);
    }

    return (
        <div className="mt-4">
            <button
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
                    <div className="d-flex gap-3 flex-wrap">
                        {images.map((image, index) => (
                            <div key={index}>
                                <img
                                    src={image}
                                    alt="Ảnh của bạn"
                                    width={120}
                                    height={150}
                                />
                                <button
                                    className="btn btn-danger btn-sm d-block mt-2"
                                    onClick={() => removeImage(index)}
                                >
                                    Xóa ảnh
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
