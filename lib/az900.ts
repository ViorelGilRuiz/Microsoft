import { createHash } from "node:crypto";
import type { ExamQuestion } from "./exam-engine.ts";
export const domains = ["Conceptos de la nube", "Arquitectura y servicios", "Administración y gobernanza"];
const entries = [
  [
    "elasticidad",
    0,
    "Una tienda necesita añadir capacidad al subir la demanda y retirarla automáticamente cuando baja.",
    "Elasticidad",
    "Escalabilidad vertical|Residencia de datos|Alta disponibilidad",
    "Elasticidad vincula la capacidad con cambios de demanda. Escalar verticalmente aumenta el tamaño de una instancia; residencia trata de ubicación; disponibilidad trata de continuidad.",
    "Configura mínimos, máximos y alertas de coste antes de habilitar el escalado automático.",
    "describe-benefits-use-cloud-services"
  ],
  [
    "iaas",
    0,
    "¿Quién instala las actualizaciones del sistema operativo invitado en una máquina virtual IaaS?",
    "El cliente",
    "Microsoft siempre|El proveedor de Internet|El fabricante del procesador",
    "Azure mantiene la infraestructura física. El cliente mantiene el sistema invitado de su VM; ni el proveedor de Internet ni el fabricante operan esa capa.",
    "Antes de elegir una VM, decide quién aplicará parches y mantiene las copias.",
    "describe-cloud-service-types"
  ],
  [
    "paas",
    0,
    "Quieres desplegar una API sin administrar el sistema operativo. ¿Qué modelo encaja?",
    "PaaS",
    "IaaS|SaaS|Nube privada",
    "PaaS proporciona una plataforma gestionada para tu código. IaaS deja el invitado a tu cargo; SaaS entrega un producto terminado; nube privada describe un modelo de implementación.",
    "Elige primero el nivel de control que necesitas sobre el sistema operativo.",
    "describe-cloud-service-types"
  ],
  [
    "zonas",
    1,
    "¿Cómo proteges una aplicación frente al fallo de un centro de datos dentro de una misma región compatible?",
    "Distribuir réplicas entre zonas de disponibilidad",
    "Duplicar grupos de recursos|Añadir etiquetas|Cambiar de suscripción",
    "Las zonas representan ubicaciones físicas separadas dentro de una región. Las otras opciones solo cambian la organización o administración de recursos.",
    "Comprueba compatibilidad zonal en toda la arquitectura, incluidas las dependencias.",
    "describe-core-architectural-components-of-azure"
  ],
  [
    "files",
    1,
    "Dos servidores Windows necesitan montar una carpeta compartida por SMB.",
    "Azure Files",
    "Azure Blob Storage|Azure Queue Storage|Azure DNS",
    "Azure Files ofrece recursos compartidos SMB. Blob almacena objetos; Queue transmite mensajes; DNS resuelve nombres.",
    "Identifica el protocolo que exige la aplicación antes de decidir el almacenamiento.",
    "describe-azure-storage-services"
  ],
  [
    "vpn",
    1,
    "Una oficina debe conectarse a una VNet mediante un túnel cifrado sobre Internet.",
    "Azure VPN Gateway",
    "ExpressRoute|Emparejamiento de VNets|Azure DNS",
    "VPN Gateway permite una VPN de sitio a sitio sobre Internet. ExpressRoute ofrece conectividad privada mediante un proveedor; el emparejamiento une VNets; DNS resuelve nombres.",
    "Si el requisito es un circuito privado, evalúa ExpressRoute en lugar de una VPN por Internet.",
    "describe-azure-compute-networking-services"
  ],
  [
    "rbac",
    1,
    "Una persona debe poder reiniciar una VM de Azure sin recibir control sobre toda la suscripción.",
    "Azure RBAC con un rol adecuado al ámbito de la VM",
    "MFA por sí sola|Azure Policy|Cifrado del disco",
    "RBAC autoriza acciones a identidades en un ámbito. MFA comprueba identidad; Policy evalúa configuraciones; el cifrado protege datos.",
    "Aplica el rol más limitado que permita la operación y el menor ámbito necesario.",
    "describe-azure-identity-access-security"
  ],
  [
    "functions",
    1,
    "Necesitas ejecutar código breve cuando se agrega un archivo a una cuenta de almacenamiento.",
    "Azure Functions",
    "Azure Virtual Desktop|Azure DNS|Microsoft Purview",
    "Functions ejecuta código en respuesta a eventos. Virtual Desktop ofrece escritorios; DNS resuelve nombres; Purview gobierna datos.",
    "Para procesos basados en eventos, revisa disparadores, reintentos y tolerancia a duplicados.",
    "describe-azure-compute-networking-services"
  ],
  [
    "policy",
    2,
    "Quieres impedir que se creen recursos fuera de las regiones permitidas.",
    "Azure Policy con efecto Deny",
    "Azure RBAC|Azure Advisor|Un presupuesto",
    "Policy puede evaluar y denegar configuraciones. RBAC determina quién puede operar; Advisor recomienda mejoras; un presupuesto supervisa gasto.",
    "Prueba una política en modo auditoría antes de aplicar una denegación amplia.",
    "describe-features-tools-azure-for-governance-compliance"
  ],
  [
    "presupuesto",
    2,
    "Quieres recibir un aviso cuando el gasto real alcanza el 80 % del objetivo.",
    "Presupuesto de Azure Cost Management",
    "Azure Pricing Calculator|Azure Resource Lock|Azure Service Health",
    "Cost Management permite alertas presupuestarias. La calculadora estima costes futuros; un bloqueo protege operaciones; Service Health informa sobre incidencias.",
    "Configura notificaciones y responsables. Una alerta presupuestaria no detiene los recursos de forma automática.",
    "describe-cost-management-azure"
  ],
  [
    "monitor",
    2,
    "Tu aplicación genera registros y necesitas filtrarlos con consultas KQL.",
    "Log Analytics en Azure Monitor",
    "Azure Advisor|Azure Service Health|Azure Pricing Calculator",
    "Log Analytics consulta registros con KQL. Advisor emite recomendaciones; Service Health informa sobre la plataforma; la calculadora estima costes.",
    "Distingue la telemetría de tu aplicación de las incidencias del proveedor.",
    "describe-monitoring-tools-azure"
  ],
  [
    "lock",
    2,
    "Un recurso crítico debe poder editarse, pero quieres evitar su eliminación accidental desde el plano de control.",
    "Bloqueo CanNotDelete",
    "Bloqueo ReadOnly|Etiqueta de propietario|Presupuesto",
    "CanNotDelete permite modificar y bloquea la eliminación en el plano de control. ReadOnly restringe también modificaciones; etiquetas y presupuestos no impiden borrar.",
    "Combina bloqueos con revisión de permisos y comprueba su alcance sobre operaciones del plano de datos.",
    "describe-features-tools-azure-for-governance-compliance"
  ]
] as const;

export const practiceBank = entries.map(([id, domain, prompt, answer, distractors, explanation, advice, module]) => ({
  question: {
    id, domain: domains[domain], prompt, type: "single_choice",
    options: [answer, ...distractors.split("|")].map(text => ({
      id: createHash("sha256").update(id + ":" + text).digest("hex").slice(0, 20),
      text,
    })),
  } satisfies ExamQuestion,
  explanation, advice, answer, module,
}));

export const learn = (module: string) => "https://learn.microsoft.com/es-es/training/modules/" + module + "/";
export function shuffled<T>(items: readonly T[]): T[] {
  const values = [...items];
  for (let index = values.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [values[index], values[other]] = [values[other], values[index]];
  }
  return values;
}
