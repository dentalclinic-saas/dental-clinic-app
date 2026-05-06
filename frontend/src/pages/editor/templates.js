// Pre-built website templates
const templates = {
  dental: {
    name: '🦷 Clínica Dental',
    description: 'Diseño profesional para clínicas dentales',
    theme: {
      colors: { primary: '#2563eb', secondary: '#1e40af', accent: '#10b981', background: '#ffffff', text: '#1e293b', surface: '#f8fafc' },
      fontFamily: 'Inter, sans-serif',
      borderRadius: '12px',
      shadowIntensity: 8,
      sectionSpacing: '80px'
    },
    sections: [
      { type: 'hero', content: { title: 'Tu Sonrisa, Nuestra Prioridad', subtitle: 'Cuidamos tu salud dental con tecnología de última generación', buttonText: 'Agendar Cita', secondaryButtonText: 'Ver Servicios' }, styles: {} },
      { type: 'stats', content: {}, styles: {} },
      { type: 'services', content: { title: 'Nuestros Servicios', subtitle: 'Tratamientos de última generación para toda la familia' }, styles: {} },
      { type: 'about', content: { title: '¿Por Qué Elegirnos?', description: 'Más de 15 años cuidando sonrisas con la mejor tecnología y profesionales expertos.' }, styles: {} },
      { type: 'team', content: { title: 'Nuestro Equipo', subtitle: 'Especialistas dedicados a tu salud dental' }, styles: {} },
      { type: 'testimonials', content: { title: 'Lo Que Dicen Nuestros Pacientes' }, styles: {} },
      { type: 'faq', content: { title: 'Preguntas Frecuentes' }, styles: {} },
      { type: 'contact', content: { title: 'Contáctanos', subtitle: 'Estamos aquí para ayudarte' }, styles: {} },
      { type: 'footer', content: { companyName: 'DentalCare' }, styles: {} }
    ]
  },
  medical: {
    name: '🏥 Centro Médico',
    description: 'Para clínicas y centros de salud',
    theme: {
      colors: { primary: '#059669', secondary: '#047857', accent: '#0ea5e9', background: '#ffffff', text: '#1e293b', surface: '#f0fdf4' },
      fontFamily: 'Inter, sans-serif',
      borderRadius: '8px',
      shadowIntensity: 6,
      sectionSpacing: '80px'
    },
    sections: [
      { type: 'hero', content: { title: 'Tu Salud, Nuestra Misión', subtitle: 'Atención médica integral con los mejores especialistas', buttonText: 'Agendar Consulta', secondaryButtonText: 'Especialidades' }, styles: {} },
      { type: 'stats', content: {}, styles: {} },
      { type: 'services', content: { title: 'Especialidades', subtitle: 'Contamos con más de 20 especialidades médicas' }, styles: {} },
      { type: 'team', content: { title: 'Nuestros Especialistas', subtitle: 'Más de 50 médicos certificados' }, styles: {} },
      { type: 'about', content: { title: 'Sobre Nosotros', description: 'Centro médico líder con tecnología de punta y atención humana.' }, styles: {} },
      { type: 'testimonials', content: { title: 'Testimonios' }, styles: {} },
      { type: 'contact', content: { title: 'Agenda Tu Cita' }, styles: {} },
      { type: 'footer', content: { companyName: 'Centro Médico' }, styles: {} }
    ]
  },
  restaurant: {
    name: '🍽️ Restaurante',
    description: 'Elegante diseño para restaurantes',
    theme: {
      colors: { primary: '#92400e', secondary: '#78350f', accent: '#f59e0b', background: '#fffbeb', text: '#451a03', surface: '#fef3c7' },
      fontFamily: 'Playfair Display, serif',
      borderRadius: '4px',
      shadowIntensity: 10,
      sectionSpacing: '100px'
    },
    sections: [
      { type: 'hero', content: { title: 'Sabores que Enamoran', subtitle: 'Cocina de autor con ingredientes frescos y locales', buttonText: 'Reservar Mesa', secondaryButtonText: 'Ver Menú' }, styles: {} },
      { type: 'services', content: { title: 'Nuestro Menú', subtitle: 'Platos preparados con pasión y dedicación' }, styles: {} },
      { type: 'gallery', content: { title: 'Nuestra Cocina', subtitle: 'Un viaje gastronómico único' }, styles: {} },
      { type: 'about', content: { title: 'Nuestra Historia', description: 'Desde 2010 ofreciendo la mejor experiencia gastronómica de la ciudad.' }, styles: {} },
      { type: 'testimonials', content: { title: 'Lo Que Dicen Nuestros Clientes' }, styles: {} },
      { type: 'contact', content: { title: 'Reservaciones', subtitle: 'Llámanos o escríbenos' }, styles: {} },
      { type: 'footer', content: { companyName: 'Restaurante' }, styles: {} }
    ]
  },
  business: {
    name: '💼 Empresa',
    description: 'Corporativo y profesional',
    theme: {
      colors: { primary: '#1e293b', secondary: '#0f172a', accent: '#3b82f6', background: '#ffffff', text: '#334155', surface: '#f1f5f9' },
      fontFamily: 'Montserrat, sans-serif',
      borderRadius: '6px',
      shadowIntensity: 6,
      sectionSpacing: '80px'
    },
    sections: [
      { type: 'hero', content: { title: 'Innovación que Transforma', subtitle: 'Soluciones empresariales de alto impacto para impulsar tu negocio', buttonText: 'Comenzar', secondaryButtonText: 'Saber Más' }, styles: {} },
      { type: 'stats', content: {}, styles: {} },
      { type: 'services', content: { title: 'Nuestros Servicios', subtitle: 'Soluciones integrales para empresas de todos los tamaños' }, styles: {} },
      { type: 'about', content: { title: 'Quiénes Somos', description: 'Empresa líder en innovación tecnológica con presencia en más de 15 países.' }, styles: {} },
      { type: 'cta', content: { title: '¿Listo Para Crecer?', buttonText: 'Contactar' }, styles: {} },
      { type: 'testimonials', content: { title: 'Casos de Éxito' }, styles: {} },
      { type: 'contact', content: { title: 'Hablemos' }, styles: {} },
      { type: 'footer', content: { companyName: 'TechCorp' }, styles: {} }
    ]
  },
  portfolio: {
    name: '🎨 Portafolio',
    description: 'Minimalista y elegante para creativos',
    theme: {
      colors: { primary: '#111111', secondary: '#333333', accent: '#6366f1', background: '#fafafa', text: '#111111', surface: '#f5f5f5' },
      fontFamily: 'Inter, sans-serif',
      borderRadius: '8px',
      shadowIntensity: 4,
      sectionSpacing: '100px'
    },
    sections: [
      { type: 'hero', content: { title: 'Hola, Soy Creativo', subtitle: 'Diseñador & Desarrollador · Creando experiencias digitales únicas', buttonText: 'Ver Proyectos', secondaryButtonText: 'Contacto' }, styles: {} },
      { type: 'gallery', content: { title: 'Mis Proyectos', subtitle: 'Una selección de mis mejores trabajos' }, styles: {} },
      { type: 'about', content: { title: 'Sobre Mí', description: 'Más de 8 años creando experiencias digitales memorables para marcas de todo el mundo.' }, styles: {} },
      { type: 'services', content: { title: 'Lo Que Hago', subtitle: 'Diseño UI/UX · Desarrollo Web · Branding' }, styles: {} },
      { type: 'testimonials', content: { title: 'Clientes Felices' }, styles: {} },
      { type: 'contact', content: { title: 'Trabajemos Juntos' }, styles: {} },
      { type: 'footer', content: { companyName: 'Mi Portafolio' }, styles: {} }
    ]
  },
  fitness: {
    name: '💪 Gimnasio',
    description: 'Energético y motivador',
    theme: {
      colors: { primary: '#dc2626', secondary: '#991b1b', accent: '#f59e0b', background: '#0f172a', text: '#f1f5f9', surface: '#1e293b' },
      fontFamily: 'Montserrat, sans-serif',
      borderRadius: '8px',
      shadowIntensity: 10,
      sectionSpacing: '80px'
    },
    sections: [
      { type: 'hero', content: { title: 'Transforma Tu Cuerpo', subtitle: 'El gimnasio más completo de la ciudad · Entrenadores certificados', buttonText: 'Únete Ahora', secondaryButtonText: 'Ver Planes' }, styles: {} },
      { type: 'stats', content: {}, styles: {} },
      { type: 'services', content: { title: 'Nuestros Programas', subtitle: 'Entrenamiento personalizado para todos los niveles' }, styles: {} },
      { type: 'team', content: { title: 'Nuestros Entrenadores', subtitle: 'Profesionales certificados a tu servicio' }, styles: {} },
      { type: 'about', content: { title: 'Nuestra Historia', description: 'Desde 2015 transformando vidas a través del fitness y la salud.' }, styles: {} },
      { type: 'testimonials', content: { title: 'Historias de Éxito' }, styles: {} },
      { type: 'contact', content: { title: 'Empieza Hoy' }, styles: {} },
      { type: 'footer', content: { companyName: 'FitGym' }, styles: {} }
    ]
  }
}

export default templates
