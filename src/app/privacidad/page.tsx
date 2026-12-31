import type { Metadata } from "next";
import styles from "./privacidad.module.css";

/**
 * Política de privacidad pública de Prospectemos (sin sesión). Es la dirección
 * que pide Meta para publicar la app; `#eliminar-datos` lleva a las
 * instrucciones de eliminación. El texto lo aprobó el dueño del negocio: si
 * cambia, actualiza también la fecha.
 */
export const metadata: Metadata = {
  title: "Política de privacidad — Prospectemos",
  description:
    "Cómo Prospectemos recaba, usa, conserva y elimina datos personales, y cómo ejercer tus derechos ARCO.",
};

export default function PrivacidadPage() {
  return (
    <main lang="es-MX" className={styles.pagina}>
      <article>
        <h1>Política de privacidad de Prospectemos</h1>
        <p>Última actualización: <time dateTime="2026-12-31">31 de diciembre de 2026</time></p>
<p>Prospectemos cuida los datos de quienes visitan su sitio, le escriben o contratan sus servicios. Este documento es nuestro aviso de privacidad integral conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, vigente en México.</p>
<h2 id="seccion-1">1. Quién es responsable de tus datos</h2>
<p><strong>Ramón Pérez Castañeda</strong>, que opera con el nombre comercial Prospectemos, con domicilio en <strong>Av. Sevilla 410, Fracc. Tahona, Zacatecas, Zac., México</strong>, es responsable de los datos personales que se describen aquí.</p>
<p>Para cualquier asunto de privacidad, escribe a <strong><a href="mailto:ramonpec@gmail.com">ramonpec@gmail.com</a></strong>.</p>
<h2 id="seccion-2">2. A quién aplica</h2>
<p>Esta política aplica a tres grupos de personas:</p>
<ul><li><strong>Visitantes y prospectos:</strong> quienes entran a prospectemos.com, ven nuestros anuncios o nos escriben por WhatsApp, correo o teléfono.</li>
<li><strong>Clientes:</strong> los negocios, profesionistas y prestadores de servicios que contratan páginas web, CRM o chatbots, y las personas de su equipo que usan nuestras plataformas en crm.prospectemos.com y chat.prospectemos.com.</li>
<li><strong>Clientes de nuestros clientes:</strong> quienes escriben a un negocio que usa nuestro CRM o chatbot, por ejemplo un taller, una florería o un consultorio.</li></ul>
<p>En el tercer caso, el responsable de tus datos es el negocio al que le escribiste. Nosotros los tratamos por cuenta de ese negocio, como encargados, para darle el servicio. Consulta también su aviso de privacidad. Si nos pides algo sobre esos datos, le avisaremos al negocio para que lo atienda.</p>
<h2 id="seccion-3">3. Qué datos recabamos</h2>
<div className={styles.tabla}><table><thead><tr><th scope="col">Tipo de datos</th><th scope="col">Ejemplos</th><th scope="col">Cómo los obtenemos</th></tr></thead><tbody><tr><td>Identificación y contacto</td><td>Nombre, teléfono, correo, nombre de tu perfil de WhatsApp</td><td>Nos los das o llegan con tu mensaje</td></tr>
<tr><td>Conversaciones</td><td>Mensajes, audios, imágenes, documentos y ubicación que decidas enviar</td><td>WhatsApp, correo o teléfono</td></tr>
<tr><td>Tu negocio</td><td>Giro, servicios, precios, horarios, textos y fotos para tu página o chatbot</td><td>Nos los das al contratar</td></tr>
<tr><td>Cuenta y uso</td><td>Correo de acceso, contraseña protegida, personas de tu equipo, número conectado, respuestas usadas</td><td>Al usar nuestras plataformas</td></tr>
<tr><td>Facturación y pago</td><td>RFC, domicilio fiscal, comprobantes de pago</td><td>Nos los das si contratas o pides factura</td></tr>
<tr><td>Origen y datos técnicos</td><td>Anuncio o enlace del que llegaste, dirección IP, tipo de navegador</td><td>Meta o tu navegador, de forma automática</td></tr></tbody></table></div>
<p>No pedimos datos sensibles, como información de salud, creencias u orientación sexual. Por favor no los envíes por chat, ni tampoco contraseñas o números de tarjeta.</p>
<p>Algunos clientes, como los consultorios médicos, pueden recibir datos de salud de sus pacientes por medio del chatbot. En ese caso, el consultorio es responsable de informar al paciente y obtener su consentimiento expreso.</p>
<p>Nuestros servicios se dirigen a personas mayores de 18 años.</p>
<h2 id="seccion-4">4. Para qué usamos tus datos</h2>
<p><strong>Finalidades necesarias para atenderte:</strong></p>
<ul><li>Responder tus preguntas y preparar cotizaciones.</li>
<li>Crear, publicar y mantener tu página web.</li>
<li>Instalar, configurar y operar tu CRM y tu chatbot.</li>
<li>Darte acceso a las plataformas, asistencia y avisos sobre el servicio.</li>
<li>Cobrar, facturar y cumplir obligaciones legales.</li>
<li>Proteger las plataformas y prevenir abusos.</li></ul>
<p><strong>Finalidades adicionales, que requieren tu consentimiento:</strong></p>
<ul><li>Enviarte promociones y novedades de Prospectemos.</li>
<li>Medir y mejorar nuestros anuncios.</li></ul>
<p>Puedes negarte a las finalidades adicionales en cualquier momento. Escribe “No quiero promociones” al correo de la sección 1 o por WhatsApp. Eso no afecta el servicio que tengas contratado.</p>
<h2 id="seccion-5">5. WhatsApp, chatbot e inteligencia artificial</h2>
<p>Cuando nos escribes por WhatsApp, tu mensaje llega a nuestro CRM y puede contestarte un asistente automático. Para redactar la respuesta, el contenido de la conversación se envía a Claude, el servicio de inteligencia artificial de la empresa Anthropic.</p>
<p>El asistente puede equivocarse. No toma decisiones con efectos legales sobre ti, y siempre puedes pedir que te atienda una persona.</p>
<h2 id="seccion-6">6. Con quién compartimos tus datos</h2>
<p>No vendemos ni rentamos tus datos personales.</p>
<p>Usamos proveedores que tratan datos por cuenta nuestra, solo para operar el servicio:</p>
<div className={styles.tabla}><table><thead><tr><th scope="col">Proveedor</th><th scope="col">Para qué</th></tr></thead><tbody><tr><td>Meta (WhatsApp, Facebook e Instagram)</td><td>Recibir y enviar mensajes, y mostrar anuncios</td></tr>
<tr><td>Anthropic (Claude)</td><td>Generar las respuestas del asistente automático</td></tr>
<tr><td>Railway</td><td>Alojar el CRM y su base de datos</td></tr>
<tr><td>Proveedores de alojamiento, dominio y correo</td><td>Publicar las páginas web y comunicarnos contigo</td></tr></tbody></table></div>
<p>Algunos de estos proveedores están en Estados Unidos o en otros países, por lo que tus datos pueden tratarse fuera de México. Meta también trata datos por cuenta propia, según su política de privacidad.</p>
<p>Fuera de esos casos, solo entregaremos tus datos a terceros cuando una autoridad competente lo exija o la ley lo permita sin tu consentimiento. Si alguna vez necesitáramos transferirlos para otro fin, te pediremos antes tu consentimiento.</p>
<h2 id="seccion-7">7. Cuánto tiempo los conservamos</h2>
<ul><li><strong>Si firmas un contrato de servicios:</strong> conservamos tu información durante 3 años a partir de que termine el contrato.</li>
<li><strong>Si solo recibes una cotización o un servicio de prueba:</strong> la conservamos 3 meses a partir de nuestro último contacto contigo.</li>
<li><strong>Mensajes de los clientes de nuestros clientes en chat.prospectemos.com:</strong> se borran a los 30 días, salvo que el negocio elija otro plazo de hasta un año. Las copias de respaldo pueden tardar 7 días más.</li>
<li><strong>Contactos, notas y recados en chat.prospectemos.com:</strong> hasta que el negocio los borre o elimine su cuenta.</li>
<li><strong>Datos de facturación:</strong> el tiempo que exijan las leyes fiscales, aunque sea mayor que los plazos anteriores.</li></ul>
<p>Al terminar el plazo eliminamos la información. También puedes pedir que la borremos antes, como se explica en la sección 8.</p>
<h2 id="eliminar-datos">8. Cómo eliminar tus datos</h2>
<p>Puedes pedir que eliminemos tus datos, incluidos los que recibimos por WhatsApp o Facebook:</p>
<ol><li>Escribe a <strong><a href="mailto:ramonpec@gmail.com">ramonpec@gmail.com</a></strong> con el asunto “Eliminar mis datos”.</li>
<li>Indica tu nombre y el número de teléfono o correo con el que nos contactaste.</li>
<li>Te confirmaremos que recibimos la solicitud. Podemos pedirte algo para comprobar que eres tú.</li>
<li>Borraremos tu contacto, tus conversaciones y tus archivos, y te avisaremos cuando esté hecho.</li></ol>
<p>Solo conservaremos lo que la ley nos obligue a guardar, por ejemplo las facturas. Los mensajes que quedan en tu propio WhatsApp los borras tú desde la aplicación.</p>
<h2 id="seccion-9">9. Tus derechos ARCO</h2>
<p>Tienes derecho a <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong>, <strong>cancelarlos</strong> u <strong>oponerte</strong> a su uso. También puedes revocar tu consentimiento o pedir que limitemos el uso de tus datos.</p>
<p>Envía tu solicitud a <strong><a href="mailto:ramonpec@gmail.com">ramonpec@gmail.com</a></strong> con:</p>
<ul><li>Tu nombre y un medio para responderte.</li>
<li>Una copia de tu identificación o, si actúas por alguien más, el documento que acredite la representación.</li>
<li>Qué derecho quieres ejercer y sobre qué datos.</li>
<li>Cualquier dato que nos ayude a localizarlos, como tu teléfono.</li>
<li>Si pides una corrección, el dato correcto y un documento que lo respalde.</li></ul>
<p>Te responderemos en un máximo de 20 días hábiles. Si tu solicitud procede, la haremos efectiva dentro de los 15 días hábiles siguientes. La ley permite ampliar cada plazo una sola vez, por un periodo igual, si el caso lo justifica. El trámite es gratuito, salvo gastos de envío o copias.</p>
<p>Si no estás de acuerdo con la respuesta, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno dentro de los 15 días hábiles siguientes a recibirla.</p>
<h2 id="seccion-10">10. Cookies</h2>
<p>Nuestras plataformas usan cookies necesarias para mantener tu sesión abierta. Si más adelante añadimos herramientas de medición o publicidad a nuestras páginas, lo indicaremos aquí. Puedes bloquear o borrar las cookies desde tu navegador, aunque algunas funciones podrían dejar de servir.</p>
<h2 id="seccion-11">11. Seguridad</h2>
<p>Protegemos tus datos con conexiones cifradas, accesos con contraseña y permisos limitados a quienes los necesitan. Ningún sistema es infalible. Si ocurre una vulneración que te afecte de forma importante, te avisaremos sin demora para que puedas protegerte.</p>
<h2 id="seccion-12">12. Cambios a esta política</h2>
<p>Publicaremos cualquier cambio en esta misma página, con su nueva fecha de actualización. Si el cambio es importante y tenemos tus datos de contacto, también te avisaremos por correo o WhatsApp.</p>
<h2 id="seccion-13">13. Contacto</h2>
<ul><li><strong>Responsable:</strong> Ramón Pérez Castañeda</li>
<li><strong>Correo:</strong> <a href="mailto:ramonpec@gmail.com">ramonpec@gmail.com</a></li>
<li><strong>Teléfono y WhatsApp:</strong> 55 6780 6348</li>
<li><strong>Domicilio:</strong> Av. Sevilla 410, Fracc. Tahona, Zacatecas, Zac., México</li>
<li><strong>Sitio:</strong> prospectemos.com</li></ul>
      </article>
    </main>
  );
}
