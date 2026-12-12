# Automatizacion de publicaciones (Meta Graph API)

Reemplaza el posteo manual por navegador con llamadas directas a la API
oficial de Meta. Nada de clics, nada de dialogos de Windows.

## Lo que falta que hagas tu (una sola vez)

1. **Generar el token de acceso** (Business Manager > Configuracion del
   negocio > Usuarios del sistema > crear/usar un Usuario del Sistema >
   Generar token). Marca los permisos:
   - pages_manage_posts
   - pages_read_engagement
   - pages_show_list
   - instagram_basic
   - instagram_content_publish
   Pide el token de **larga duracion** (o de Usuario del Sistema, que no
   expira). Pegamelo y yo lo guardo como variable de entorno, nunca en
   texto plano en el repo.

2. **Confirmar el ID de la Pagina** (deberia ser el mismo asset_id que
   ya usamos: 1524816177380478 para "Vermilion Routes").

3. **Obtener el ID de la cuenta de Instagram conectada**: con el token
   de arriba, abre en el navegador:
   `https://graph.facebook.com/v21.0/1524816177380478?fields=instagram_business_account&access_token=TU_TOKEN`
   y copiame el numero que devuelve.

4. **Subir los videos a una URL publica.** La API no acepta tu disco
   local: necesita una URL https que Meta pueda descargar. La opcion
   mas simple ya que tienes el repo de Next.js en Vercel: crear una
   carpeta `public/social/` en el proyecto, poner ahi los .mp4 que
   quieras publicar, hacer deploy, y usar
   `https://vermilionroutes.com/social/nombre-del-video.mp4` como
   `video_url` en el schedule.

## Como se corre despues de eso

```
cd automation
pip install -r requirements.txt
set META_PAGE_ACCESS_TOKEN=...   (o export en Mac/Linux)
set META_PAGE_ID=1524816177380478
set META_IG_BUSINESS_ID=...
python run_scheduled_posts.py schedule.json
```

Para que se publique solo, sin que tengas que acordarte: crea una tarea
en el **Programador de Tareas de Windows** que corra ese ultimo comando
cada 10-15 minutos. El script revisa `schedule.json`, publica lo que ya
le toca segun `scheduled_utc`, y marca cada entrada como "published"
para no repetirla.

## Limitacion real a tener en cuenta

Un mismo post se ve igual para todo el mundo a la hora en que se
publica: no existe "una hora por pais" para una sola publicacion. Lo
que si hacemos es elegir horarios UTC que caen en horas pico para
varios mercados prioritarios a la vez (ver comentarios `_target` en
`schedule.example.json`).

Threads no esta incluido todavia: su API de publicacion requiere una
app aparte dada de alta en developers.facebook.com con su propio
token; lo armamos en una siguiente fase si quieres.
