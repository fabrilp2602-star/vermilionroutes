"""
meta_publisher.py
Publica contenido en Facebook, Instagram y (opcionalmente) Threads
usando las APIs oficiales de Meta (Graph API). Sin navegador, sin clics.

REQUISITOS (una sola vez, los debe generar Pablo manualmente por seguridad):
1. PAGE_ACCESS_TOKEN  -> Token de acceso de la Pagina de Facebook "Vermilion Routes"
   (Business Manager > Configuracion > Usuarios del sistema > Generar token
   con permisos: pages_manage_posts, pages_read_engagement, pages_show_list,
   instagram_basic, instagram_content_publish)
   Debe ser un token de LARGA DURACION (60 dias) o de Usuario del Sistema (no expira).
2. PAGE_ID            -> ID numerico de la pagina de Facebook (asset_id=1524816177380478
   para "Vermilion Routes", confirmar en Configuracion > Paginas)
3. IG_BUSINESS_ID     -> ID de la cuenta de Instagram profesional conectada a esa Pagina
   (Graph API Explorer: GET /{PAGE_ID}?fields=instagram_business_account)
4. Los videos deben estar accesibles por una URL PUBLICA (https). La Graph API no
   acepta subir un archivo local directamente para Instagram; para Facebook si admite
   subida binaria directa, pero para mantener un solo flujo usamos URL publica para
   ambos. La forma mas simple: subir los .mp4 a vermilionroutes.com/public/social/ 
   (el propio repo Next.js) o a un bucket (Vercel Blob / S3) y usar esa URL.

Variables de entorno esperadas (no hardcodear tokens en este archivo):
  META_PAGE_ACCESS_TOKEN
  META_PAGE_ID
  META_IG_BUSINESS_ID
  META_GRAPH_VERSION (opcional, default v21.0)
"""

import os
import time
import requests

GRAPH_VERSION = os.environ.get("META_GRAPH_VERSION", "v21.0")
BASE_URL = f"https://graph.facebook.com/{GRAPH_VERSION}"


class MetaPublishError(RuntimeError):
    pass


def _get_token():
    token = os.environ.get("META_PAGE_ACCESS_TOKEN")
    if not token:
        raise MetaPublishError(
            "Falta META_PAGE_ACCESS_TOKEN en el entorno. Genera el token en "
            "Business Manager > Usuarios del sistema y expo'rtalo antes de correr este script."
        )
    return token


def publish_facebook_video(page_id: str, video_url: str, caption: str,
                            scheduled_publish_time: int | None = None) -> dict:
    """
    Publica (o programa) un video en una Pagina de Facebook.
    scheduled_publish_time: timestamp UNIX en UTC (10 min a 6 meses en el futuro).
    Si es None, se publica de inmediato.
    """
    token = _get_token()
    params = {
        "access_token": token,
        "file_url": video_url,
        "description": caption,
    }
    if scheduled_publish_time:
        params["published"] = "false"
        params["scheduled_publish_time"] = scheduled_publish_time

    resp = requests.post(f"{BASE_URL}/{page_id}/videos", data=params, timeout=120)
    if resp.status_code != 200:
        raise MetaPublishError(f"Facebook rechazo la publicacion: {resp.status_code} {resp.text}")
    return resp.json()


def publish_instagram_video(ig_business_id: str, video_url: str, caption: str,
                             is_reel: bool = True) -> dict:
    """
    Publica un video/reel en Instagram. La API de Instagram NO soporta
    scheduled_publish_time: el contenedor se crea, se espera a que Meta
    procese el video, y se publica de inmediato. Para "programar", este
    script debe ejecutarse en el momento deseado (ver run_scheduled_posts.py).
    """
    token = _get_token()

    # Paso 1: crear el contenedor de medios
    create_params = {
        "access_token": token,
        "caption": caption,
    }
    if is_reel:
        create_params["media_type"] = "REELS"
        create_params["video_url"] = video_url
    else:
        create_params["media_type"] = "VIDEO"
        create_params["video_url"] = video_url

    resp = requests.post(f"{BASE_URL}/{ig_business_id}/media", data=create_params, timeout=120)
    if resp.status_code != 200:
        raise MetaPublishError(f"Instagram rechazo el contenedor: {resp.status_code} {resp.text}")
    creation_id = resp.json()["id"]

    # Paso 2: esperar a que el video termine de procesarse
    status = "IN_PROGRESS"
    for _ in range(30):  # hasta ~5 minutos
        check = requests.get(
            f"{BASE_URL}/{creation_id}",
            params={"fields": "status_code", "access_token": token},
            timeout=30,
        )
        status = check.json().get("status_code", "IN_PROGRESS")
        if status == "FINISHED":
            break
        if status == "ERROR":
            raise MetaPublishError(f"Instagram fallo al procesar el video: {check.text}")
        time.sleep(10)
    else:
        raise MetaPublishError("Instagram tardo demasiado en procesar el video (timeout).")

    # Paso 3: publicar
    publish = requests.post(
        f"{BASE_URL}/{ig_business_id}/media_publish",
        data={"creation_id": creation_id, "access_token": token},
        timeout=60,
    )
    if publish.status_code != 200:
        raise MetaPublishError(f"Instagram rechazo la publicacion: {publish.status_code} {publish.text}")
    return publish.json()
