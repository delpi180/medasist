# Med Assist — Demo Interactiva

Asistente inteligente de enfermería. Demo de producto para presentación a inversores/jurado.

## ¿Qué es?

Med Assist simula un asistente de enfermería hospitalaria con:

- **Panel de camas** con estado en tiempo real (estable / atención / crítico)
- **Doble barrera farmacológica** — bloqueo automático si el paciente es alérgico al medicamento
- **Registro por voz** con Web Speech API (manos libres) + simulación para demo sin micrófono
- **Calculadora de infusión** con barra de progreso animada
- **Centro de alertas** con badge en tiempo real
- **Registro de actividad** centralizado y cronológico

> No hay servidor, base de datos ni login. Todo son datos simulados en memoria. No es un dispositivo médico real.

## Cómo correr

```bash
npm install
npm run dev
```

Abrir en el navegador: `http://localhost:5173`

## Caso estrella — guion de demo

1. Abrir → clic en **"Ingresar a la demo"**
2. En el Panel de Camas, entrar a **Cama 12** (Carlos Mendoza — Neumonía, alérgico a penicilina)
3. Intentar **Administrar "Penicilina G"** → salta la alerta roja de **doble barrera farmacológica** *(momento clave)*
4. Cancelar, luego administrar **"Paracetamol"** → confirmación verde, aparece en Registro
5. Pulsar el ícono **Micrófono** → dictar una nota de evolución → Guardar → aparece en Registro con 🎙️
6. Ir a **Calculadora** → ingresar `100 ml / factor 20 / ritmo 10` → ver tiempo e iniciar simulación
7. Ir a **Alertas** → reconocer una alerta → badge se actualiza
8. Pulsar ✨ **Próximamente** → mostrar visión del producto (voz IA, resumen de turno, alertas predictivas)
9. Cerrar en el **Registro** centralizado con todas las acciones mezcladas

## Módulo Perfil — guion de demo

1. Ir a **Perfil** → mostrar nombre del enfermero, barra de progreso del turno y contadores
2. Tocar el ícono de estado de una tarea para avanzarla (pendiente → en curso → completada) → barra sube
3. Tocar "Cama X" en una tarea → navega directo a la ficha del paciente
4. Pulsar **"Entregar turno"** → se abre el resumen autogenerado con camas, medicamentos pendientes y alertas
5. Seleccionar compañero destinatario → escribir o dictar una nota adicional por voz
6. Pulsar **"Copiar resumen"** → texto listo para pegar donde sea
7. Pulsar **"Confirmar entrega"** → confirmación visual + queda en el Registro de Actividad

> "La entrega de turno deja de ser un papel o un audio de WhatsApp — MedAssist arma el reporte solo con los datos del día."
