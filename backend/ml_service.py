import json
import torch
import io
from PIL import Image
import torchvision.transforms as transforms

# Kelas untuk klasifikasi gambar
class InsectClassifier:
    def __init__(self, model_path):
        # Load metadata (class_names, img_size, dll)
        metadata_path = model_path.replace("model_torchscript.pt", "model_metadata.json")
        with open(metadata_path, "r") as f:
            metadata = json.load(f)

        self.class_names = metadata["class_names"]
        self.img_size    = metadata.get("img_size", 224)
        self.mean        = metadata.get("imagenet_mean", [0.485, 0.456, 0.406])
        self.std         = metadata.get("imagenet_std",  [0.229, 0.224, 0.225])

        # Deteksi device
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        # Load TorchScript model
        self.model = torch.jit.load(model_path, map_location=self.device)
        self.model.eval()

        print(f"[MLService] Model loaded | device={self.device} | classes={len(self.class_names)}")

        # Transform — sama persis dengan eval_transform saat training
        self.transform = transforms.Compose([
            transforms.Resize((self.img_size, self.img_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=self.mean, std=self.std),
        ])

    def predict(self, image_bytes, top_k=1):
        # Buka gambar dari bytes
        image  = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        tensor = self.transform(image).unsqueeze(0).to(self.device)

        with torch.no_grad():
            logits = self.model(tensor)
            probs  = torch.softmax(logits, dim=1)[0]

        # Ambil top-k prediksi
        k           = min(top_k, len(self.class_names))
        top_probs, top_idxs = torch.topk(probs, k=k)

        predictions = [
            {
                "label":      self.class_names[idx.item()],
                "confidence": round(prob.item() * 100, 2),  # dalam persen
            }
            for prob, idx in zip(top_probs, top_idxs)
        ]

        return predictions