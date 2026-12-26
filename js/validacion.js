// validacion.js
// Funciones puras de validación: reciben valores y devuelven un mensaje de error o null.
// No tocan el DOM ni localStorage.

const EDAD_MINIMA = 16;

export function validarUsuario(valor, { min = 3, max = 20 } = {}) {
  const texto = valor.trim();
  const regex = /^[a-zA-Z0-9](?:[a-zA-Z0-9_-]*[a-zA-Z0-9])?$/
  if (!texto) return 'El nombre de usuario es obligatorio.';
  if (texto.length < min || texto.length > max) {
    return `El nombre de usuario debe tener entre ${min} y ${max} caracteres.`;
  }
  if (!regex.test(texto)) return 'Introduce un nombre válido. puede tener - y _ entre letras o numeros'
  return null;
}

export function validarEmail(valor) {
  const email = valor.trim();
  const regex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!email) return 'El correo electrónico es obligatorio.';
  if (!regex.test(email)) return 'Introduce un correo electrónico válido.';
  return null;
}

export function validarPassword(valor, { min = 8 } = {}) {
  if (!valor) return 'La contraseña es obligatoria.';
  if (valor.length < min) return `La contraseña debe tener al menos ${min} caracteres.`;
  if (!/[A-ZÁÉÍÓÚÜÑ]/.test(valor)) return 'La contraseña debe incluir al menos una mayúscula.';
  if (!/[0-9]/.test(valor)) return 'La contraseña debe incluir al menos un número.';
  return null;
}

export function validarRepetirPassword(repetida, original) {
  if (!repetida) return 'Repite la contraseña.';
  if (repetida !== original) return 'Las contraseñas no coinciden.';
  return null;
}

export function aFecha(valor) {
  // Parseo local para evitar cambios de día por zonas horarias.
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

export function validarFechaNacimiento(valor, edadMinima = EDAD_MINIMA) {
  if (!valor) return 'La fecha de nacimiento es obligatoria.';

  const fecha = aFecha(valor);
  if (Number.isNaN(fecha.getTime()) ||
      fecha.getFullYear() !== Number(valor.slice(0, 4)) ||
      fecha.getMonth() !== Number(valor.slice(5, 7)) - 1 ||
      fecha.getDate() !== Number(valor.slice(8, 10))) {
    return 'Introduce una fecha válida.';
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  if (fecha > hoy) return 'La fecha de nacimiento no puede ser futura.';

  let edad = hoy.getFullYear() - fecha.getFullYear();
  const aunNoCumple =
    hoy.getMonth() < fecha.getMonth() ||
    (hoy.getMonth() === fecha.getMonth() && hoy.getDate() < fecha.getDate());
  if (aunNoCumple) edad--;

  if (edad < edadMinima) return `Debes tener al menos ${edadMinima} años.`;
  return null;
}

export function validarCondiciones(aceptadas) {
  return aceptadas ? null : 'Debes aceptar los términos y condiciones.';
}

// Teléfono español. Es opcional salvo que la persona prefiera que la llamen.
export function validarTelefono(valor, llamadaMarcada = false) {
  const numero = valor.replace(/[\s-]/g, '');
  const regexTelefono = /^(?:(?:\+|00)34[\s.-]?)?[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}$/;

  if (numero === '') {
    return llamadaMarcada
      ? 'Debes introducir un teléfono si prefieres que te llamemos.'
      : null;
  }
  return regexTelefono.test(numero) ? null : 'Introduce un teléfono español válido.';
}

// Valida un campo de descripción larga/corta.
// Retorna { valido, longitud, error } para poder usar la longitud en el contador.
export function validarDescripcion(valor, { min = 10, max = 300 } = {}) {
  const texto = String(valor ?? '').trim();
  const longitud = texto.length;

  if (!texto) {
    return { valido: false, longitud: 0, error: 'La descripción es obligatoria.' };
  }
  if (longitud < min) {
    return { valido: false, longitud, error: `La descripción debe tener al menos ${min} caracteres.` };
  }
  if (longitud > max) {
    return { valido: false, longitud, error: `La descripción no puede superar los ${max} caracteres.` };
  }

  return { valido: true, longitud, error: null };
}

// Utilidad genérica: valida al salir del campo y, después, mientras se escribe.
export function configurarEventosValidacion(campos, validarCampo) {
  const camposTocados = new Set();

  campos.forEach((campo) => {
    campo.addEventListener('blur', () => {
      camposTocados.add(campo);
      validarCampo(campo);
    });
    campo.addEventListener('input', () => {
      if (camposTocados.has(campo)) validarCampo(campo);
    });
  });
}
