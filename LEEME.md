# Elegí tu tema

Página para que cada invitado al casamiento de Betania y Cristian elija una canción para la noche.

- `index.html` — la página.
- `fondo.jpg` — la ilustración de la invitación sin el reloj ni los textos (bailarines, flores, guitarra, poncho y mate).
- `apps-script/Codigo.gs` — el código que guarda los temas en una planilla de Google.

## Cómo funciona

- El invitado escribe su nombre y busca la canción (el buscador usa el catálogo de iTunes, no necesita clave).
  Puede escuchar 30 segundos de cada resultado. Si no la encuentra, puede escribirla a mano (`Tema - Artista`).
- Un tema por invitado: el celular recuerda quién es, y si vuelve a entrar ve su tema y puede cambiarlo.
- No se puede repetir una canción que ya eligió otro.
- Abajo, entre los bailarines y la guitarra, pasa la lista de los temas que ya eligieron todos.

## Conectar la planilla (una sola vez, 5 minutos)

Mientras `API` esté vacía en `index.html`, la página anda en **modo prueba**: guarda los temas solo en el
navegador donde se abre. Para que se junten los de todos:

1. Crear una planilla nueva en Google Sheets (por ejemplo "Temas del casamiento").
2. Menú **Extensiones > Apps Script**. Borrar lo que haya y pegar todo `apps-script/Codigo.gs`. Guardar.
3. **Implementar > Nueva implementación**. Tipo: **Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona**.
4. Autorizar los permisos que pide (es tu propia planilla).
5. Copiar la **URL de la aplicación web** (termina en `/exec`) y pegarla en `index.html`:

   ```js
   const API = 'https://script.google.com/macros/s/XXXXXXXX/exec';
   ```

Los temas van apareciendo en la hoja **Temas**, con un link para buscar cada uno en YouTube (útil para el DJ).

Si más adelante cambiás `Codigo.gs`, hay que hacer **Implementar > Gestionar implementaciones > Editar > Nueva versión**
para que tome el cambio (la URL sigue siendo la misma).
