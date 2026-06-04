import os
from google import genai
from google.genai import types

# Kelas untuk menangani permintaan informasi menggunakan Gemini AI
class GeminiExpert:
    def __init__(self, api_key: str):
        self.client = genai.Client(api_key=api_key)

    def get_insect_info(self, insect_name: str) -> str:
        prompt = f"""
        Berdasarkan hasil identifikasi gambar, serangga ini adalah "{insect_name}".
        Tolong berikan informasi detail dengan format yang rapi dan menarik:
        - Nama Ilmiah:
        - Nama Umum:
        - Spesies:
        - Genus:
        - Famili:
        - Habitat:
        - Fun Fact: (Berikan 1 atau 2 fakta unik yang jarang diketahui)
        
        Berikan jawaban langsung tanpa basa-basi pengantar.
        """

        # Menyiapkan konten input untuk model AI
        contents = [
            types.Content(
                role="user",
                parts=[types.Part(text=prompt)],
            )
        ]

        # Urutan model yang dicoba (dari yang paling diinginkan)
        models_to_try = [
            "gemini-2.5-flash-lite",
            "gemini-2.5-flash",
            "gemini-1.5-flash",
            "gemini-1.5-flash-8b",
        ]

        last_error = None
        for model_id in models_to_try:
            try:
                # Konfigurasi proses generasi AI
                generate_content_config = types.GenerateContentConfig(
                    temperature=0.7,
                    max_output_tokens=1024,
                )

                # Menghasilkan respons secara streaming
                full_response = ""
                for chunk in self.client.models.generate_content_stream(
                    model=model_id,
                    contents=contents,
                    config=generate_content_config,
                ):
                    # Menggabungkan setiap potongan teks respons
                    if chunk.text:
                        full_response += chunk.text

                print(f"[Gemini] Berhasil menggunakan model: {model_id}")
                return full_response

            except Exception as e:
                print(f"[Gemini] Model {model_id} gagal: {e}")
                last_error = e
                continue

        # Semua model gagal
        raise last_error