import asyncio
import json
import subprocess
import sys
from pathlib import Path
import edge_tts

from narration_voice import narrate

ROOT = Path(r"C:\dev\proyectos\vermilion")
OUT_AUDIO = ROOT / "public" / "audio" / "destinations"
OUT_AUDIO.mkdir(parents=True, exist_ok=True)
TMP = ROOT / "output" / "tmp_narrations"
TMP.mkdir(parents=True, exist_ok=True)

PAUSE_SEC = 0.42

# Spanish uses the shared video voice (narration_voice.py). Usage: py -3.12 generate_destination_narrations.py [es en ...]
VOICES = {
    "en": ("en-US-GuyNeural", "-5%", "-3Hz"),
    "fr": ("fr-FR-HenriNeural", "-6%", "-4Hz"),
    "de": ("de-DE-ConradNeural", "-6%", "-4Hz"),
    "it": ("it-IT-DiegoNeural", "-6%", "-4Hz"),
    "pt": ("pt-BR-AntonioNeural", "-6%", "-4Hz"),
    "ja": ("ja-JP-KeitaNeural", "-6%", "-4Hz"),
    "zh": ("zh-CN-YunyangNeural", "-6%", "-4Hz"),
}

# 6 lines per card (each ending with a brief trust + WhatsApp/advisor CTA)
SCRIPTS = {
    "es": {
        "ecuador": [
            "En lo alto de los Andes, Quito guarda siglos de historia, arte y oro en cada iglesia.",
            "A pocos kilómetros, la Avenida de los Volcanes despierta frente al Cotopaxi.",
            "En lo profundo de un cráter volcánico, la laguna de Quilotoa cambia de color con el cielo.",
            "El agua ruge con fuerza al caer por el Pailón del Diablo, entre neblina y selva nublada.",
            "Y más allá de la cordillera, el río se abre paso hacia la Amazonía viva.",
            "Un país de cuatro mundos, con atención directa y respaldo ante emergencias. Escríbenos por WhatsApp o explora las rutas aquí abajo.",
        ],
        "galapagos": [
            "En medio del océano Pacífico, la naturaleza sigue escribiendo sus propias reglas.",
            "Islotes volcánicos y aguas turquesa rodean las costas de Isabela.",
            "Aquí, los lobos marinos descansan en la arena, sin temor al ser humano.",
            "Y el piquero de patas azules habita las rocas como dueño del paisaje.",
            "Bajo la superficie, cada inmersión revela un ecosistema irrepetible.",
            "Galápagos se vive con tranquilidad y respaldo ante emergencias. Escríbenos por WhatsApp o explora las rutas aquí abajo.",
        ],
        "combined": [
            "Todo comienza en el corazón colonial de Quito, a dos mil ochocientos metros de altura.",
            "Asciende hacia el Chimborazo, el punto más cercano al sol desde el centro de la Tierra.",
            "Recorre tradiciones vivas entre los telares y mercados de los Andes.",
            "Desciende hasta la Amazonía, donde el bosque late con vida en cada esquina.",
            "Y cruza hacia las islas encantadas para encontrarte con fauna única en libertad.",
            "De la cordillera al archipiélago, con atención directa y respaldo ante emergencias. Escríbenos por WhatsApp o explora las rutas aquí abajo.",
        ],
    },
    "en": {
        "ecuador": [
            "High in the Andes, Quito holds centuries of history, art, and gold inside every church.",
            "Just beyond the city, the Avenue of the Volcanoes awakens beneath Cotopaxi.",
            "Deep within a volcanic crater, Quilotoa Lagoon shifts color with the passing sky.",
            "Water thunders down Pailón del Diablo, wrapped in mist and cloud forest.",
            "And across the mountains, the river winds deep into the living Amazon.",
            "Four worlds in one journey, with direct support and emergency backing. Message us on WhatsApp or explore the routes below.",
        ],
        "galapagos": [
            "In the middle of the Pacific Ocean, nature still writes its own rules.",
            "Volcanic islets and turquoise waters surround the shores of Isabela.",
            "Here, sea lions rest calmly on the shore, unafraid of human presence.",
            "And the blue-footed booby stands over the rocks as keeper of the coast.",
            "Beneath the surface, every swim reveals a remarkable living ecosystem.",
            "Experience Galápagos with direct guidance and emergency backing. Message us on WhatsApp or explore the routes below.",
        ],
        "combined": [
            "It begins in the colonial heart of Quito, high at twenty-eight hundred meters.",
            "Rise toward Chimborazo, the closest point to the sun from the center of the Earth.",
            "Walk through living traditions across the markets and looms of the Andes.",
            "Descend into the Amazon, where the rainforest pulses with life at every turn.",
            "Then cross to the enchanted islands to meet remarkable wildlife roaming free.",
            "From mountains to islands, with direct support and emergency backing. Message us on WhatsApp or explore the routes below.",
        ],
    },
    "fr": {
        "ecuador": [
            "Sur les hauteurs des Andes, Quito abrite des siècles d’histoire, d’art et d’or.",
            "À quelques kilomètres, l’Avenue des Volcans s’éveille face au Cotopaxi.",
            "Au cœur d’un cratère volcanique, la lagune de Quilotoa change de couleur avec le ciel.",
            "Les eaux rugissent au Pailón del Diablo, au milieu de la brume et de la forêt nuageuse.",
            "Et au-delà de la cordillère, le fleuve s’ouvre vers l’Amazonie vivante.",
            "Un pays aux quatre mondes, avec accompagnement direct et assistance en cas d’urgence. Écrivez-nous sur WhatsApp ou explorez les itinéraires.",
        ],
        "galapagos": [
            "Au milieu de l’océan Pacifique, la nature écrit encore ses propres règles.",
            "Îlots volcaniques et eaux turquoise entourent les côtes d’Isabela.",
            "Ici, les otaries se reposent sur le rivage sans craindre l’homme.",
            "Et le fou à pieds bleus veille sur les rochers volcaniques.",
            "Sous la surface, chaque plongée révèle un écosystème unique.",
            "Vivez les Galápagos avec accompagnement direct et assistance en cas d’urgence. Écrivez-nous sur WhatsApp ou explorez les itinéraires.",
        ],
        "combined": [
            "Tout commence dans le cœur colonial de Quito, à deux mille huit cents mètres d’altitude.",
            "Montez vers le Chimborazo, le point le plus proche du soleil depuis le centre de la Terre.",
            "Découvrez des traditions vivantes parmi les marchés des Andes.",
            "Descendez vers l’Amazonie, où la forêt vibre de vie à chaque instant.",
            "Puis rejoignez les îles enchantées pour rencontrer une faune libre et unique.",
            "Des Andes à l’archipel, avec accompagnement direct et assistance en cas d’urgence. Écrivez-nous sur WhatsApp ou explorez les itinéraires.",
        ],
    },
    "de": {
        "ecuador": [
            "Hoch in den Anden bewahrt Quito Jahrhunderte an Geschichte, Kunst und Gold.",
            "Nur wenige Kilometer entfernt erwacht die Straße der Vulkane vor dem Cotopaxi.",
            "Tief in einem Vulkankrater wechselt die Lagune Quilotoa ihre Farbe mit dem Himmel.",
            "Tosendes Wasser stürzt am Pailón del Diablo durch Nebel und Bergregenwald.",
            "Und jenseits der Kordillere führt der Fluss tief in den lebendigen Amazonas.",
            "Vier Welten in einer Reise, mit direkter Betreuung und Notfallabsicherung. Schreiben Sie uns per WhatsApp oder entdecken Sie die Routen.",
        ],
        "galapagos": [
            "Mitten im Pazifik schreibt die Natur noch immer ihre eigenen Regeln.",
            "Vulkanische Inseln und türkisfarbenes Wasser umgeben die Küste von Isabela.",
            "Hier ruhen Seelöwen entspannt am Ufer, ohne Scheu vor dem Menschen.",
            "Und der Blaufußtölpel wacht über die dunklen Lavafelsen.",
            "Unter der Wasseroberfläche zeigt jeder Tauchgang ein einzigartiges Ökosystem.",
            "Erleben Sie Galápagos mit direkter Betreuung und Notfallabsicherung. Schreiben Sie uns per WhatsApp oder entdecken Sie die Routen.",
        ],
        "combined": [
            "Alles beginnt im kolonialen Herzen von Quito auf zweitausendachthundert Metern Höhe.",
            "Steigen Sie auf zum Chimborazo, dem sonnennächsten Punkt vom Erdmittelpunkt.",
            "Erleben Sie lebendige Traditionen auf den Märkten der Anden.",
            "Hinab geht es in den Amazonas, wo der Regenwald voller Leben pulsiert.",
            "Und weiter auf die verzauberten Inseln zu einzigartiger Wildnis in Freiheit.",
            "Von den Anden bis zu den Inseln, mit direkter Betreuung und Notfallabsicherung. Schreiben Sie uns per WhatsApp oder entdecken Sie die Routen.",
        ],
    },
    "it": {
        "ecuador": [
            "In alto sulle Ande, Quito custodisce secoli di storia, arte e oro in ogni chiesa.",
            "Poco oltre la città, il Viale dei Vulcani si risveglia davanti al Cotopaxi.",
            "Nel cuore di un cratere vulcanico, la laguna di Quilotoa cambia colore con il cielo.",
            "L’acqua ruggisce scendendo dal Pailón del Diablo, tra nebbia e foresta nebulosa.",
            "E oltre la cordigliera, il fiume si apre verso l’Amazzonia viva.",
            "Quattro mondi in un solo viaggio, con assistenza diretta e supporto per emergenze. Scrivici su WhatsApp o esplora gli itinerari qui sotto.",
        ],
        "galapagos": [
            "In mezzo all’oceano Pacifico, la natura scrive ancora le sue regole.",
            "Isolotti vulcanici e acque turchesi circondano le coste di Isabela.",
            "Qui i leoni marini riposano sulla sabbia senza timore dell’uomo.",
            "E la sula dalle zampe azzurre osserva l’orizzonte dalle rocce vulcaniche.",
            "Sotto la superficie, ogni immersione rivela un ecosistema straordinario.",
            "Vivi le Galápagos con assistenza diretta e supporto per emergenze. Scrivici su WhatsApp o esplora gli itinerari qui sotto.",
        ],
        "combined": [
            "Tutto inizia nel cuore coloniale di Quito, a duemilaottocento metri d’altezza.",
            "Sali verso il Chimborazo, il punto più vicino al sole dal centro della Terra.",
            "Scopri tradizioni vive tra i tessuti e i mercati delle Ande.",
            "Scendi fino all’Amazzonia, dove la foresta batte di vita in ogni angolo.",
            "E attraversa l’oceano verso le isole per incontrare una fauna unica in libertà.",
            "Dalle Ande all’arcipelago, con assistenza diretta e supporto per emergenze. Scrivici su WhatsApp o esplora gli itinerari qui sotto.",
        ],
    },
    "pt": {
        "ecuador": [
            "No alto dos Andes, Quito guarda séculos de história, arte e ouro em cada igreja.",
            "Logo adiante, a Avenida dos Vulcões desperta diante do majestoso Cotopaxi.",
            "No fundo de uma cratera vulcânica, a lagoa de Quilotoa muda de cor com o céu.",
            "A água ruge com força no Pailón del Diablo, entre neblina e floresta nublada.",
            "E além da cordilheira, o rio se abre caminho pela Amazônia viva.",
            "Um país de quatro mundos, com atendimento direto e suporte em emergências. Fale conosco no WhatsApp ou explore os roteiros abaixo.",
        ],
        "galapagos": [
            "No meio do oceano Pacífico, a natureza ainda escreve as próprias regras.",
            "Ilhotas vulcânicas e águas turquesa cercam as costas de Isabela.",
            "Aqui, os leões-marinhos descansam na areia sem medo da presença humana.",
            "E o atobá-de-pés-azuis domina as rochas vulcânicas à beira do mar.",
            "Sob a superfície, cada mergulho revela um ecossistema único.",
            "Viva Galápagos com atendimento direto e suporte em emergências. Fale conosco no WhatsApp ou explore os roteiros abaixo.",
        ],
        "combined": [
            "Tudo começa no coração colonial de Quito, a dois mil e oitocentos metros de altitude.",
            "Suba até o Chimborazo, o ponto mais próximo do sol a partir do centro da Terra.",
            "Percorra tradições vivas entre os mercados e teares dos Andes.",
            "Desça até a Amazônia, onde a floresta pulsa com vida em cada esquina.",
            "E cruze para as ilhas encantadas para encontrar uma fauna única em liberdade.",
            "Da cordilheira ao arquipélago, com atendimento direto e suporte em emergências. Fale conosco no WhatsApp ou explore os roteiros abaixo.",
        ],
    },
    "ja": {
        "ecuador": [
            "アンデス高地のキトには、何世紀もの歴史と芸術、黄金の建築が息づいています。",
            "街を抜けると、コトパクシ山を望む火山の街道が広がります。",
            "火口に広がるキロトア湖は、空の光に合わせて色を変えます。",
            "霧深い雲霧林の中、パイロン・デル・ディアブロの滝が力強く響き渡ります。",
            "そして山脈を越えると、豊かなアマゾンの川へと道が開けます。",
            "専任サポートと緊急時対応で安心の旅を。WhatsAppでお問い合わせいただくか、下のルートをご覧ください。",
        ],
        "galapagos": [
            "太平洋の真ん中で、自然はいまも独自のルールを刻み続けています。",
            "火山性の小島とターコイズブルーの海がイサベラ島を包みます。",
            "ここではアシカたちが人を恐れることなく、静かに海辺でくつろいでいます。",
            "アオアシカツオドリが火山岩の上から美しい海を見渡します。",
            "海の下では、潜るたびにかけがえのない生態系が広がります。",
            "専任サポートと緊急時対応で安心のガラパゴスを。WhatsAppでお問い合わせいただくか、下のルートをご覧ください。",
        ],
        "combined": [
            "旅は標高二千八百メートル、歴史あるキトの旧市街から始まります。",
            "地球の中心から太陽に最も近い山、チンボラソへと向かいます。",
            "アンデスの市場や織物の中に息づく伝統に触れます。",
            "そして生命あふれるアマゾンの熱帯雨林へと下っていきます。",
            "さらに海を越えて、野生の動物たちが自由に暮らすガラパゴス諸島へ。",
            "山脈から島々まで、専任サポートと緊急時対応で安心の旅を。WhatsAppでお問い合わせいただくか、下のルートをご覧ください。",
        ],
    },
    "zh": {
        "ecuador": [
            "在安第斯高原之上，基多保存着数百年历史、艺术与金色教堂的辉煌。",
            "离开城市不久，火山大道便在科托帕希雪峰前缓缓展开。",
            "深邃的火山口中，基洛托阿湖随着天色变换出迷人的碧蓝。",
            "在雾气缭绕的云雾林里，魔鬼之锅瀑布奔腾轰鸣。",
            "翻越山脉之后，蜿蜒的河流带你进入生机勃勃的亚马逊雨林。",
            "全程专人对接，并提供应急保障。欢迎通过 WhatsApp 联系我们，或浏览下方路线。",
        ],
        "galapagos": [
            "在辽阔的太平洋中央，大自然依然书写着自己的法则。",
            "火山小岛与碧绿海水环抱着伊莎贝拉岛的海岸。",
            "在这里，海狮安然栖息在沙滩上，毫不畏惧人类。",
            "蓝脚鲣鸟傲立于黑色熔岩之上，宛如海岸的主人。",
            "潜入水下，每一次探索都揭示着独特的海洋生态。",
            "全程专人对接，并提供应急保障。欢迎通过 WhatsApp 联系我们，或浏览下方路线。",
        ],
        "combined": [
            "旅程始于海拔两千八百米的基多殖民老城。",
            "随后前往钦博拉索火山，那是距地心最接近太阳的地方。",
            "穿行于安第斯山脉的集市与织物之间，感受鲜活传统。",
            "接着深入亚马逊雨林，聆听生机盎然的自然律动。",
            "再跨越海洋，来到加拉帕戈斯群岛，邂逅自由栖息的珍奇动物。",
            "从雪山到群岛，全程专人对接并提供应急保障。欢迎通过 WhatsApp 联系我们，或浏览下方路线。",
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

    manifest_path = ROOT / "data" / "destinationNarrationsI18n.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for lang in sys.argv[1:] or SCRIPTS:
        manifest[lang] = {}
        if lang == "es":
            for card_id, lines in SCRIPTS[lang].items():
                out_mp3 = OUT_AUDIO / f"{card_id}-{lang}.mp3"
                entry = await narrate(lines, lang, out_mp3, TMP)
                manifest[lang][card_id] = {"audio": f"/audio/destinations/{out_mp3.name}", **entry}
                print(f"[{lang}] {card_id}: {entry['duration']:.1f}s")
            continue
        voice, rate, pitch = VOICES[lang]
        for card_id, lines in SCRIPTS[lang].items():
            parts = []
            slides_meta = []
            cursor = 0.0
            for idx, text in enumerate(lines):
                p = TMP / f"{card_id}_{lang}_{idx}.mp3"
                await synth(text, p, voice, rate, pitch)
                dur = get_duration(p)
                slides_meta.append({"start": round(cursor, 2), "caption": text})
                parts.append(p)
                cursor += dur
                if idx < len(lines) - 1:
                    parts.append(silence)
                    cursor += PAUSE_SEC
            parts.append(tail)
            cursor += 0.5

            lst = TMP / f"{card_id}_{lang}.txt"
            lst.write_text("\n".join(f"file '{x.resolve().as_posix()}'" for x in parts), encoding="utf-8")
            out_mp3 = OUT_AUDIO / f"{card_id}-{lang}.mp3"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                 "-ar", "24000", "-ac", "1", "-b:a", "40k", str(out_mp3)],
                check=True,
            )
            total = get_duration(out_mp3)
            kb = round(out_mp3.stat().st_size / 1024)
            manifest[lang][card_id] = {
                "audio": f"/audio/destinations/{card_id}-{lang}.mp3",
                "duration": round(total, 2),
                "slides": slides_meta,
            }
            print(f"[{lang}] {card_id}: {total:.1f}s | {kb} KB")

    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    asyncio.run(main())
