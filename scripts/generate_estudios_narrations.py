import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts

ROOT = Path(r"C:\dev\proyectos\vermilion")
OUT_AUDIO = ROOT / "public" / "audio" / "estudios"
OUT_AUDIO.mkdir(parents=True, exist_ok=True)
TMP = ROOT / "output" / "tmp_estudios_audio"
TMP.mkdir(parents=True, exist_ok=True)

PAUSE_SEC = 0.42

VOICES = {
    "es": ("es-US-AlonsoNeural", "-6%", "-4Hz"),
    "en": ("en-US-GuyNeural", "-5%", "-3Hz"),
    "zh": ("zh-CN-YunyangNeural", "-6%", "-4Hz"),
}

# 5 escenas por modalidad — sin precios en el audio, tono documental + cierre de confianza
SCRIPTS = {
    "es": {
        "lujo": [
            "En la modalidad Lujo, el aprendizaje comienza en el corazón histórico de Quito, con hoteles de categoría superior.",
            "Continúa entre las comunidades de Otavalo y los volcanes de los Andes, con acompañamiento privado en cada etapa.",
            "En la Amazonía, la selva se convierte en un aula viva junto a guías expertos.",
            "Luego, el viaje navega siete días por Galápagos a bordo del crucero ECO Galaxy.",
            "Una experiencia académica de primer nivel, con atención directa y respaldo ante emergencias. Descarga el PDF o reserva con nuestro equipo.",
        ],
        "valor": [
            "La modalidad Relación calidad-precio equilibra comodidad, cultura y ciencia en veintidós días de expedición.",
            "Desde el Quito colonial hasta los mercados de Otavalo, cada encuentro conecta teoría y vida real.",
            "Atraviesa los Andes y desciende hacia la Amazonía para descubrir su biodiversidad junto a comunidades locales.",
            "En Galápagos, cinco días de crucero en el NEMO I acercan a los estudiantes a la fauna en libertad.",
            "Todo organizado con atención directa y respaldo ante emergencias. Descarga el PDF o escríbenos por WhatsApp.",
        ],
        "economico": [
            "La modalidad Económico mantiene la ruta completa de veintidós días por Ecuador, cuidando cada detalle del aprendizaje.",
            "Recorre Quito, Otavalo, los Andes y la Amazonía con actividades educativas, culturales y comunitarias.",
            "Explora cascadas y montañas en Baños antes de volar hacia el archipiélago.",
            "En Galápagos, una estancia terrestre de siete días en Santa Cruz e Isabela permite explorar las islas con mayor flexibilidad.",
            "Acompañamiento cercano y respaldo ante emergencias durante todo el viaje. Descarga el PDF o consulta con nuestro equipo.",
        ],
    },
    "en": {
        "lujo": [
            "In the Luxury edition, learning begins in historic Quito with upscale boutique accommodations.",
            "Continue through Otavalo communities and the Avenue of the Volcanoes with private support at every step.",
            "In the Amazon, the rainforest becomes a living classroom guided by local specialists.",
            "Then sail for seven days through the Galápagos aboard the ECO Galaxy cruise.",
            "A premier academic expedition with direct support and emergency backing. Download the PDF or speak with our team.",
        ],
        "valor": [
            "The Best Value edition balances comfort, culture, and field science across twenty-two days.",
            "From colonial Quito to the markets of Otavalo, every stop connects classroom ideas to real life.",
            "Cross the Andes and descend into the Amazon to explore biodiversity alongside local communities.",
            "In the Galápagos, a five-day NEMO I cruise brings students close to wildlife roaming free.",
            "All coordinated with direct support and emergency backing. Download the PDF or message us on WhatsApp.",
        ],
        "economico": [
            "The Economy edition keeps the full twenty-two-day Ecuador journey while optimizing costs smartly.",
            "Explore Quito, Otavalo, the Andes, and the Amazon through hands-on cultural and educational activities.",
            "Visit waterfalls and highlands in Baños before flying out to the archipelago.",
            "In the Galápagos, a seven-day land-based stay across Santa Cruz and Isabela offers flexible island discovery.",
            "Dedicated guidance and emergency backing throughout the entire trip. Download the PDF or reach out to our team.",
        ],
    },
    "zh": {
        "lujo": [
            "在奢华方案中，研学之旅从历史悠久的基多老城启程，下榻高品质酒店。",
            "随后前往奥塔瓦洛社区与安第斯火山区，全程享受专属团队陪伴。",
            "深入亚马逊雨林，在专业导师带领下把自然变成生动的课堂。",
            "接着搭乘生态银河号游轮，在加拉帕戈斯开启七天海上探索。",
            "高标准国际研学体验，专人对接并提供应急保障。欢迎下载 PDF 或联系我们的顾问团队。",
        ],
        "valor": [
            "超值方案在二十二天行程中，兼顾舒适住宿、文化交流与自然科考。",
            "从基多殖民老城到奥塔瓦洛集市，让课堂知识与真实世界紧密相连。",
            "穿越安第斯山脉并进入亚马逊雨林，与当地社区共同探索生物多样性。",
            "在加拉帕戈斯搭乘 NEMO I 游轮五日航行，近距离观察自由栖息的珍稀动物。",
            "全程专人对接并提供应急保障。欢迎下载 PDF 或通过 WhatsApp 联系我们。",
        ],
        "economico": [
            "经济方案完整保留二十二天厄瓜多尔研学路线，合理控制预算不减体验。",
            "深入基多、奥塔瓦洛、安第斯与亚马逊，参与丰富的文化与社区实践。",
            "在巴尼奥斯探索瀑布与山地风貌后，飞往加拉帕戈斯群岛。",
            "群岛段安排七天陆地住宿，灵活探访圣克鲁斯岛与伊莎贝拉岛。",
            "全程贴心陪伴并提供应急保障。欢迎下载 PDF 或联系我们的顾问咨询详情。",
        ],
    },
}


def get_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        text=True,
    ).strip()
    return float(out)


async def synth(text: str, out_path: Path, voice: str, rate: str, pitch: str) -> None:
    if out_path.exists() and out_path.stat().st_size > 1000:
        return
    for attempt in range(1, 5):
        try:
            use_pitch = pitch if attempt <= 2 else "+0Hz"
            await edge_tts.Communicate(text, voice, rate=rate, pitch=use_pitch).save(str(out_path))
            return
        except Exception:
            if attempt == 4:
                raise
            await asyncio.sleep(1.5 * attempt)


async def main() -> None:
    silence = TMP / "silence.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
         "-t", str(PAUSE_SEC), "-q:a", "9", "-acodec", "libmp3lame", str(silence)],
        check=True,
    )
    tail = TMP / "tail.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
         "-t", "0.5", "-q:a", "9", "-acodec", "libmp3lame", str(tail)],
        check=True,
    )

    manifest = {}
    for lang, (voice, rate, pitch) in VOICES.items():
        manifest[lang] = {}
        for mod_key, lines in SCRIPTS[lang].items():
            parts = []
            slides_meta = []
            cursor = 0.0
            for idx, text in enumerate(lines):
                p = TMP / f"{mod_key}_{lang}_{idx}.mp3"
                await synth(text, p, voice, rate, pitch)
                dur = get_duration(p)
                slides_meta.append({"start": round(cursor, 2), "caption": text})
                parts.append(p)
                cursor += dur
                if idx < len(lines) - 1:
                    parts.append(silence)
                    cursor += PAUSE_SEC
            parts.append(tail)

            lst = TMP / f"{mod_key}_{lang}.txt"
            lst.write_text("\n".join(f"file '{x.resolve().as_posix()}'" for x in parts), encoding="utf-8")
            out_mp3 = OUT_AUDIO / f"{mod_key}-{lang}.mp3"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                 "-ar", "24000", "-ac", "1", "-b:a", "40k", str(out_mp3)],
                check=True,
            )
            total = get_duration(out_mp3)
            kb = round(out_mp3.stat().st_size / 1024)
            manifest[lang][mod_key] = {
                "audio": f"/audio/estudios/{mod_key}-{lang}.mp3",
                "duration": round(total, 2),
                "slides": slides_meta,
            }
            print(f"[{lang}] {mod_key}: {total:.1f}s | {kb} KB")

    (ROOT / "data" / "estudiosNarrationsI18n.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print("ALL 9 ESTUDIOS AUDIO FILES + MANIFEST READY!")


if __name__ == "__main__":
    asyncio.run(main())
