"""
run_scheduled_posts.py
Revisa schedule.json y publica cualquier entrada cuyo horario ya llego,
marcandola como publicada para no repetirla. Disenado para correr cada
10-15 minutos via el Programador de Tareas de Windows (Task Scheduler),
asi no se necesita dejar nada corriendo todo el dia.

Uso:
    python run_scheduled_posts.py schedule.json

El archivo de entorno (.env, cargado manualmente antes de correr, o
variables del sistema) debe tener:
    META_PAGE_ACCESS_TOKEN=...
    META_PAGE_ID=...
    META_IG_BUSINESS_ID=...
"""

import json
import os
import sys
from datetime import datetime, timezone

from meta_publisher import publish_facebook_video, publish_instagram_video, MetaPublishError


def load_schedule(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_schedule(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def main(path):
    data = load_schedule(path)
    now = datetime.now(timezone.utc)
    changed = False

    for entry in data["posts"]:
        if entry.get("status") == "published":
            continue

        scheduled_at = datetime.fromisoformat(entry["scheduled_utc"]).replace(tzinfo=timezone.utc)
        if scheduled_at > now:
            continue  # todavia no toca

        page_id = os.environ.get("META_PAGE_ID")
        ig_id = os.environ.get("META_IG_BUSINESS_ID")

        try:
            if entry["platform"] == "facebook":
                result = publish_facebook_video(
                    page_id=page_id,
                    video_url=entry["video_url"],
                    caption=entry["caption"],
                )
            elif entry["platform"] == "instagram":
                result = publish_instagram_video(
                    ig_business_id=ig_id,
                    video_url=entry["video_url"],
                    caption=entry["caption"],
                    is_reel=entry.get("is_reel", True),
                )
            else:
                print(f"Plataforma desconocida: {entry['platform']}")
                continue

            entry["status"] = "published"
            entry["published_at_utc"] = now.isoformat()
            entry["result"] = result
            changed = True
            print(f"[OK] {entry['platform']} -> {entry.get('video_name', entry['video_url'])}")

        except MetaPublishError as e:
            entry["status"] = "error"
            entry["error"] = str(e)
            changed = True
            print(f"[ERROR] {entry['platform']} -> {e}")

    if changed:
        save_schedule(path, data)


if __name__ == "__main__":
    schedule_path = sys.argv[1] if len(sys.argv) > 1 else "schedule.json"
    main(schedule_path)
