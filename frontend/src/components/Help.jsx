import Button from "./ui/Button.jsx";
import { Card, CardTitle, PageHeader } from "./ui/Layout.jsx";

const TOPICS = [
  { icon: "day", title: "Registra tu día", text: "En Mi día elige la fecha y anota tus horas de sueño y vasos de agua. El ánimo, los alimentos y la nota son opcionales. Puedes volver a editar cualquier registro." },
  { icon: "history", title: "Revisa con amabilidad", text: "El Historial muestra todos tus registros. En el dashboard también verás ideas generales de alimentos y avisos orientativos de sueño o descanso activo basados en tus registros." },
  { icon: "moon", title: "¿Cómo leer los mensajes de sueño?", text: "Menos de 6 horas muestra una invitación a priorizar el descanso si puedes. Entre 7 y 9 horas ofrece un refuerzo amable. Es una regla sencilla: cada persona y cada día son distintos." },
  { icon: "weights", title: "¿Cómo registrar tu ejercicio?", text: "En Ejercicio elige el tipo de actividad. Para cardio, yoga o pilates anota la duración. Para pesas, agrega cada ejercicio con sus series, repeticiones y peso; si no usaste peso, escribe 0. Después puedes editar o eliminar la sesión." },
  { icon: "chart", title: "¿Cómo leer tus estadísticas?", text: "Verás tus últimos 7 o 30 días. La racha de registro cuenta los días seguidos que guardaste; la de descanso, las noches seguidas de 7 a 9 horas. Si hoy aún no registras, se cuentan hasta ayer." },
  { icon: "leaf", title: "Explora alimentos", text: "En Alimentos encontrarás opciones agrupadas con su descripción. Son sugerencias generales, no un plan alimentario." },
  { icon: "user", title: "Tu cuenta y tus datos", text: "Tus registros están asociados a tu cuenta. Desde Perfil puedes eliminarla escribiendo de nuevo tu contraseña actual; también se borran todos tus registros y la acción no se puede deshacer." }
];

export default function Help({ onNavigate }) {
  return (
    <div className="space-y-7">
      <PageHeader description="No hay que completar todo ni registrar todos los días. Empieza por lo que te sirva." title="Ayuda" />
      <div className="grid gap-5 md:grid-cols-2">
        {TOPICS.map(({ icon, title, text }) => (
          <Card key={title}>
            <CardTitle icon={icon}>{title}</CardTitle>
            <p className="mt-4 leading-7 text-muted">{text}</p>
          </Card>
        ))}
      </div>
      <Button onClick={() => onNavigate("entries")}>Ir a Mi día</Button>
    </div>
  );
}
