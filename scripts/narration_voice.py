"""Voz compartida de las narraciones de la web (misma voz que los videos de Vermilion).

Cada frase se genera aparte, con su propio ritmo y tono, se le quita el silencio
de los extremos y se une con pausas reales para que no suene leída de corrido.
"""
import array
import asyncio
import subprocess
from pathlib import Path

import edge_tts

SR = 24000
VOICES = {
    "es": "es-MX-JorgeNeural",
    "en": "en-US-AndrewNeural",
    "zh": "zh-CN-YunxiNeural",
}
# (ritmo, tono) por frase; la última es el cierre con la llamada a la acción.
PROSODY = [("+4%", "+2Hz"), ("+7%", "+0Hz"), ("+2%", "-2Hz"), ("+6%", "+1Hz"), ("+3%", "-1Hz")]
CLOSING = ("+6%", "+2Hz")
PAUSES = [0.45, 0.38, 0.52, 0.42, 0.55]
TAIL = 0.5
_CUT = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03"


def _is_complete(mp3: Path) -> bool:
    """El servicio a veces corta la frase; una completa siempre acaba en silencio."""
    raw = subprocess.check_output(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    )
    tail = array.array("h", raw)[-int(0.18 * SR):]
    return bool(tail) and max(abs(v) for v in tail) < 200


async def _say(text: str, out: Path, voice: str, rate: str, pitch: str) -> None:
    for attempt in range(1, 7):
        try:
            await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(out))
            if _is_complete(out):
                return
            raise RuntimeError(f"Frase cortada: {text}")
        except Exception:
            if attempt == 6:
                raise
            await asyncio.sleep(2 * attempt)


def _pcm(mp3: Path) -> bytes:
    return subprocess.check_output(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", str(mp3),
         "-af", f"{_CUT},areverse,{_CUT},areverse", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    )


def _silence(seconds: float) -> bytes:
    return b"\x00\x00" * round(seconds * SR)


async def narrate(lines: list[str], lang: str, out_mp3: Path, tmp: Path) -> dict:
    """Genera out_mp3 y devuelve su duración y el segundo en que empieza cada frase."""
    tmp.mkdir(parents=True, exist_ok=True)
    audio, slides = b"", []
    for i, text in enumerate(lines):
        last = i == len(lines) - 1
        rate, pitch = CLOSING if last else PROSODY[i % len(PROSODY)]
        clip = tmp / f"{out_mp3.stem}_{i}.mp3"
        await _say(text, clip, VOICES[lang], rate, pitch)
        slides.append({"start": round(len(audio) / 2 / SR, 2), "caption": text})
        audio += _pcm(clip) + _silence(TAIL if last else PAUSES[i % len(PAUSES)])
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
         "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-b:a", "48k", str(out_mp3)],
        input=audio, check=True,
    )
    return {"duration": round(len(audio) / 2 / SR, 2), "slides": slides}
