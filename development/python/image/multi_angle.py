import argparse
import os
import torch
from PIL import Image
from diffusers import DiffusionPipeline
from diffusers.utils import load_image

def generate_shifted_angle(image_path: str):
    print("🚀 Inizializzazione di Qwen-Image-Edit su M4 Max (Metal Performance Shaders)...")
    
    # 1. Definiamo i repository ufficiali usati anche nei nodi ComfyUI
    base_model_id = "Qwen/Qwen-Image-Edit-2511"
    lora_model_id = "fal/Qwen-Image-Edit-2511-Multiple-Angles-LoRA"
    
    # 2. Carichiamo la pipeline usando la GPU unificata del Mac
    # Utilizziamo torch.bfloat16 per la massima precisione senza compromessi qualitativi
    pipe = DiffusionPipeline.from_pretrained(
        base_model_id, 
        torch_dtype=torch.bfloat16, 
        device_map="mps"  # Forza l'accelerazione nativa su chip Apple Silicon M4
    )
    
    print("📦 Caricamento dei pesi LoRA Multi-Angle di fal...")
    # 3. Iniettiamo i pesi del LoRA estratti dal workflow
    pipe.load_lora_weights(lora_model_id)
    
# 4. Verifica e caricamento dell'immagine sorgente passata come parametro
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"Immagine non trovata: {image_path}")

    init_image = Image.open(image_path).convert("RGB")
    
    # 5. Sintassi nativa del prompt spaziale (96 posizioni totali supportate)
    # Formato rigido: <sks> [azimuth] [elevation] [distance]
    # Esempi: [side view / front view / back view], [eye level / top down], [medium shot / close up / wide shot]
    camera_prompt = (
        "<sks> [side view] [eye level] [medium shot], "
        "of the subject in image 1, everything else remains the same, high fidelity"
    )
    
    print(f"📸 Generazione in corso con inquadratura: {camera_prompt}")
    
    # 6. Esecuzione del campionamento dell'immagine (Inference)
    # La pipeline calcola le variazioni mantenendo la coerenza del soggetto iniziale
    output_data = pipe(
        image=init_image, 
        prompt=camera_prompt,
        num_inference_steps=28,  # Step ottimali per preservare i dettagli
        guidance_scale=6.0       # Coerenza semantica con il prompt d'angolo
    )
    
    # 7. Estrazione e salvataggio del file finale
    final_image = output_data.images[0]
    final_image.save("output_rotated_angle.png")
    
    print("✨ Immagine elaborata con successo e salvata in 'output_rotated_angle.png'!")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Genera viste multiple di un'immagine")
    parser.add_argument("--image", required=True, help="Percorso dell'immagine di input")
    args = parser.parse_args()
    generate_shifted_angle(args.image)
