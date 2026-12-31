#!/usr/bin/env python3
"""Edit a photo with a mask using a Qwen image-edit model via MLX-Gen (mflux)."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

# Default model: a Qwen image-edit (Edit-Plus, 2511) reference. By default this is
# a Hugging Face repo id resolved by MLX-Gen (mflux) from the local HF cache (or
# downloaded on demand). Override with --model for a local model directory, e.g.
# the quantized model at ../../model/qwen-image-edit-2511-mlx-4bit.
DEFAULT_MODEL: str = "AbstractFramework/qwen-image-edit-2511-8bit"
# Logical model name understood by mflux's ModelConfig.from_name /
# qwen_image_edit_2511(). The 2511 model is an Edit-Plus variant.
DEFAULT_MODEL_NAME: str = "qwen-image-edit-2511"
# Qwen Image Edit is not a turbo model: 40 steps works well for Edit-Plus.
DEFAULT_STEPS: int = 40
DEFAULT_SEED: int = 1928374650
# Qwen Image Edit uses guidance 4.0 for edits and masked inpaint.
DEFAULT_GUIDANCE: float = 4.0
DEFAULT_OUTPUT: Path = Path("./test/tmp/mlx-mask.png")
# Local directory must contain these subfolders to be treated as a complete model.
REQUIRED_MODEL_SUBDIRS: tuple[str, ...] = ("text_encoder", "tokenizer", "transformer", "vae")


def bounded_integer(option: str, minimum: int, maximum: int | None = None) -> "callable":
    def checker(value: str) -> int:
        try:
            parsed = int(value)
        except ValueError:
            raise argparse.ArgumentTypeError(f"{option} must be an integer, got '{value}'.")
        if parsed < minimum:
            raise argparse.ArgumentTypeError(f"{option} must be >= {minimum}, got {parsed}.")
        if maximum is not None and parsed > maximum:
            raise argparse.ArgumentTypeError(f"{option} must be <= {maximum}, got {parsed}.")
        return parsed

    return checker


def non_empty_text(option: str) -> "callable":
    def checker(value: str) -> str:
        if not value or not value.strip():
            raise argparse.ArgumentTypeError(f"{option} must be non-empty.")
        return value

    return checker


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="mlx-mask",
        description="Edit or inpaint an image with a mask using a Qwen image-edit model via MLX-Gen (mflux).",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
        epilog=(
             "The whole image is conditioned by the source and only the masked "
             "(white) area is repainted, e.g. to remove vegetation hiding the house "
             "(QwenImageEdit)."
         ),
     )
    parser.add_argument(
         "--model",
        type=non_empty_text("--model"),
        default=DEFAULT_MODEL,
        help="Hugging Face repo id (default) or local model directory for Qwen image-edit.",
     )
    parser.add_argument(
         "--image",
        type=Path,
        required=True,
        help="Source image to edit or inpaint (PNG/JPG).",
     )
    parser.add_argument(
         "--mask",
        type=Path,
        required=True,
        help="Mask image. White = repaint, black = preserve.",
     )
    parser.add_argument(
         "--prompt",
        type=non_empty_text("--prompt"),
        required=True,
        help="Text describing the desired result, e.g. 'restore the house, no vegetation'.",
     )
    parser.add_argument(
          "--steps",
        type=bounded_integer("--steps", 1, 1000),
        default=DEFAULT_STEPS,
        help="Number of inference steps (Qwen Image Edit is not a turbo model, 40 works well).",
      )
    parser.add_argument(
          "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help="Output image path (.png, .jpg, .jpeg).",
         )
    return parser


def validate_input(parser: argparse.ArgumentParser, value: Path) -> Path:
    if not value.exists():
        parser.error(f"Input file not found: {value}")
    if value.is_dir():
        parser.error(f"Input must be a file, not a directory: {value}")
    return value


def validate_mask(parser: argparse.ArgumentParser, value: Path) -> Path:
    if not value.exists():
        parser.error(f"Mask file not found: {value}")
    if value.is_dir():
        parser.error(f"Mask must be a file, not a directory: {value}")
    return value


def validate_model(parser: argparse.ArgumentParser, value: str) -> str:
    """Validate the model reference.

    A local model directory must contain the expected subfolders. A value that is
    not a local directory (e.g. a Hugging Face repo id) is passed through to mflux,
    which resolves it from the HF cache or downloads it on demand.
    """
    resolved = Path(value).expanduser()
    if resolved.is_dir():
        missing = [name for name in REQUIRED_MODEL_SUBDIRS if not (resolved / name).is_dir()]
        if missing:
            parser.error(
                f"Model directory is incomplete at '{resolved}'. Missing subdirectories: {', '.join(missing)}"
            )
    return value


def validate_output(parser: argparse.ArgumentParser, output: Path) -> Path:
    parent = output.parent
    if output.is_dir():
        parser.error(f"Output path must be a file, not a directory: {output}")
    suffix = output.suffix.lower()
    if suffix not in {".png", ".jpg", ".jpeg"}:
        parser.error(f"Output must be a .png, .jpg, or .jpeg file, got '{suffix or '(none)'}'")
    if not parent.exists():
        parser.error(f"Output parent directory does not exist: {parent}")
    return output


def generate(args: argparse.Namespace) -> Path:
    from mflux.models.common.config import ModelConfig
    from mflux.models.qwen.variants.edit.qwen_image_edit import QwenImageEdit

    model_config = ModelConfig.from_name(model_name=DEFAULT_MODEL_NAME)
    model = QwenImageEdit(model_path=str(args.model), model_config=model_config)

    image = model.generate_image(
        seed=DEFAULT_SEED,
        prompt=args.prompt,
        image_paths=[str(args.image)],
        mask_path=args.mask,
        num_inference_steps=args.steps,
        guidance=DEFAULT_GUIDANCE,
    )

    image.save(path=args.output, overwrite=False)
    return args.output


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()

    validate_input(parser, args.image)
    args.mask = validate_mask(parser, args.mask)
    args.model = validate_model(parser, args.model)
    validate_output(parser, args.output)

    try:
        generate(args)
    except (OSError, RuntimeError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print(f"Immagine modificata salvata in: {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
