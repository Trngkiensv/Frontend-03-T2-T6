import { useState } from "react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { removeBackground } from "@imgly/background-removal";

interface FaceAnalysisProps {
    image: string;
    glassesImage: string;
}

async function loadImage(src: string) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    await img.decode();
    return img;
}

async function cutOutGlasses(src: string) {
    const img = await loadImage(src);
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không tạo được canvas.");
    ctx.drawImage(img, 0, 0);
    const blob = await removeBackground(canvas.toDataURL("image/png"), {
        model: "isnet_quint8",
    });
    const cutout = await createImageBitmap(blob);
    canvas.width = cutout.width;
    canvas.height = cutout.height;
    ctx.drawImage(cutout, 0, 0);
    cutout.close();
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let left = canvas.width;
    let top = canvas.height;
    let right = -1;
    let bottom = -1;
    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            const alpha = pixels[(y * canvas.width + x) * 4 + 3];
            if (alpha > 10) {
                left = Math.min(left, x);
                top = Math.min(top, y);
                right = Math.max(right, x);
                bottom = Math.max(bottom, y);
            }
        }
    }
    if (right < left) throw new Error("Không thấy chiếc kính trong ảnh.");
    const result = document.createElement("canvas");
    result.width = right - left + 1;
    result.height = bottom - top + 1;
    const resultCtx = result.getContext("2d");
    if (!resultCtx) throw new Error("Không cắt được ảnh kính.");
    resultCtx.drawImage(
        canvas,
        left,
        top,
        result.width,
        result.height,
        0,
        0,
        result.width,
        result.height,
    );
    return result;
}

export default function FaceAnalysis({
    image,
    glassesImage,
}: FaceAnalysisProps) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [resultImage, setResultImage] = useState("");
    async function handleTryOn() {
        setLoading(true);
        setMessage("Đang nhận diện khuôn mặt...");
        setResultImage("");
        let detector: FaceLandmarker | null = null;
        try {
            const photo = await loadImage(image);
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm",
            );
            detector = await FaceLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
                },
                runningMode: "IMAGE",
                numFaces: 1,
            });

            const face = detector.detect(photo).faceLandmarks[0];
            if (!face) {
                setMessage("Không tìm thấy khuôn mặt.");
                return;
            }
            const eye1 = face[468];
            const eye2 = face[473];
            let leftScreenEye;
            let rightScreenEye;
            if (eye1.x < eye2.x) {
                leftScreenEye = eye1;
                rightScreenEye = eye2;
            } else {
                leftScreenEye = eye2;
                rightScreenEye = eye1;
            }
            const eyes = [leftScreenEye, rightScreenEye];
            const x1 = eyes[0].x * photo.naturalWidth;
            const y1 = eyes[0].y * photo.naturalHeight;
            const x2 = eyes[1].x * photo.naturalWidth;
            const y2 = eyes[1].y * photo.naturalHeight;
            const distance = Math.hypot(x2 - x1, y2 - y1);
            if (distance < 1) throw new Error("Không tìm thấy vị trí mắt.");
            setMessage("Đang ghép kính vào ảnh...");
            const glasses = await cutOutGlasses(glassesImage);
            const width = distance * 2.4;
            const height = (width * glasses.height) / glasses.width;
            const canvas = document.createElement("canvas");
            const scale = Math.min(
                1,
                800 / photo.naturalWidth,
                800 / photo.naturalHeight,
            );
            canvas.width = Math.round(photo.naturalWidth * scale);
            canvas.height = Math.round(photo.naturalHeight * scale);
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Không ghép được ảnh.");
            ctx.scale(scale, scale);
            ctx.drawImage(photo, 0, 0);
            const centerX = (x1 + x2) / 2 - distance * 0.15;
            const centerY = (y1 + y2) / 2;
            const angle = Math.atan2(y2 - y1, x2 - x1);
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(angle);
            ctx.drawImage(glasses, -width / 2, -height / 2, width, height);
            ctx.restore();
            setResultImage(canvas.toDataURL("image/png"));
            setMessage("Đã ghép kính thành công!");
        } catch (error) {
            console.error(error);
            setMessage("Không ghép được kính. Hãy thử ảnh khác.");
        } finally {
            detector?.close();
            setLoading(false);
        }
    }
    return (
        <div className="mt-2">
            <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                disabled={loading}
                onClick={handleTryOn}
            >
                {loading ? "Đang xử lý..." : "Đeo kính lên ảnh"}
            </button>

            {message && <p className="small mt-2">{message}</p>}

            {resultImage && (
                <img
                    src={resultImage}
                    alt="Ảnh đã ghép kính"
                    className="img-fluid rounded border mt-2"
                    style={{ maxWidth: 350 }}
                />
            )}
        </div>
    );
}
