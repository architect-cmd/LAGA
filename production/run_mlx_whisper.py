import sys
import json
import argparse
import mlx_whisper

def main():
    parser = argparse.ArgumentParser(description="Run MLX-Whisper transcription")
    parser.add_argument("audio_path", help="Path to audio file")
    parser.add_argument("--model", default="small", help="Model size")
    parser.add_argument("--language", default="sv", help="Language code")
    parser.add_argument("--output_dir", required=True, help="Output directory")
    parser.add_argument("--output_format", default="json", help="Output format")
    parser.add_argument("--verbose", default="False", help="Verbose output")
    parser.add_argument("--max_speakers", type=int, help="Max speakers")

    args = parser.parse_args()

    print(f"Transcribing {args.audio_path} with model {args.model}...")

    try:
        # Run transcription
        result = mlx_whisper.transcribe(
            args.audio_path,
            path_or_hf_repo=f"mlx-community/whisper-{args.model}",
            language=args.language,
            verbose=args.verbose == "True"
        )

        # Save result
        output_file = f"{args.output_dir}/{args.audio_path.split('/')[-1].split('.')[0]}.json"
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)

        print(f"Transcription saved to {output_file}")

    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
