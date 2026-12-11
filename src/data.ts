export type Reservation = { code: string; name: string; phone: string; date: string; time: string; guests: number; zone: string; status: 'Pendiente' | 'Confirmada' | 'En mesa' | 'Finalizada' | 'Cancelada'; occasion: string }
export const zones = ['Central / Tarima', 'Cubierta / Familiar', 'Pet-Friendly / Terraza']
export const initialReservations: Reservation[] = [
  { code: 'PATIO-101', name: 'Camila Demo', phone: '3000000001', date: '2026-12-11', time: '19:00', guests: 4, zone: zones[0], status: 'Confirmada', occasion: 'Salida con amigos' },
  { code: 'PATIO-102', name: 'Andrés Invitado', phone: '3000000002', date: '2026-12-11', time: '20:00', guests: 6, zone: zones[1], status: 'Pendiente', occasion: 'Cumpleaños' },
  { code: 'PATIO-103', name: 'Valentina Demo', phone: '3000000003', date: '2026-12-11', time: '20:30', guests: 2, zone: zones[2], status: 'En mesa', occasion: 'Cita' },
]
export const events = [
  { id: 1, category: 'Música en vivo', title: 'Noche de Crossover & DJ Set', day: 'Viernes', time: '8:00 p. m.', area: 'Zona Tarima', image: 'photo-1470229722913-7c0e2dbbafd3', note: 'Entrada libre · Aforo limitado' },
  { id: 2, category: 'Partidos', title: 'La Selección en pantalla gigante', day: 'Sábado', time: '6:00 p. m.', area: 'Patio central', image: 'photo-1522778119026-d647f0596c20', note: 'Reserva recomendada' },
  { id: 3, category: 'Especiales', title: 'Tarde acústica & pet-friendly', day: 'Domingo', time: '4:30 p. m.', area: 'Terraza', image: 'photo-1516280440614-37939bbacd81', note: 'Entrada libre' },
]
export const promos = [
  { title: 'Jueves de autor', description: '2×1 en cerveza artesanal y margaritas, de 5:00 p. m. a 8:30 p. m.', tag: 'JUEVES · 5–8:30 PM', image: 'photo-1514362545857-3bc16c4c7d1b' },
  { title: 'Cumpleaños en El Patio', description: 'Para grupos de seis o más: elige una ronda de shots o un postre de cortesía.', tag: 'CELEBRA AQUÍ', image: 'photo-1530103862676-de8c9debad1d' },
  { title: 'Domingo de terraza', description: 'Ven con tu mascota y descubre beneficios en contenedores seleccionados.', tag: 'PET-FRIENDLY', image: 'photo-1543466835-00a7907e9de1' },
]
export const vendors = [
  { name: 'Brassa Burger & Grill', type: 'Parrilla', range: '$22.000 – $45.000', image: 'photo-1568901346375-23c9450c58cd', description: 'Hamburguesas a la parrilla y sabores para compartir.' },
  { name: 'La Barra Central', type: 'Coctelería', range: '$15.000 – $32.000', image: 'photo-1514362545857-3bc16c4c7d1b', description: 'Coctelería clásica y de autor para alargar la noche.' },
  { name: 'Alitas & Costillas Co.', type: 'BBQ', range: '$24.000 – $48.000', image: 'photo-1527477396000-e27163b481c2', description: 'Alitas, costillas y salsas de la casa.' },
  { name: 'Café & Postres del Sur', type: 'Café', range: '$8.000 – $22.000', image: 'photo-1509042239860-f550ce710b93', description: 'Café del sur y algo dulce para la sobremesa.' },
  { name: 'Tacos & Antojos', type: 'Mexicana', range: '$14.000 – $30.000', image: 'photo-1551506885-7e5f2df2d26c', description: 'Tacos y antojos llenos de color.' },
  { name: 'Pizzería Artesanal', type: 'Pizza', range: '$20.000 – $50.000', image: 'photo-1579751626657-72bc17010498', description: 'Pizza artesanal recién salida del horno.' },
]
const localPhotos: Record<string, string> = {
  'photo-1517248135467-4c7edcad34c4': '/images/hero.jpg',
  'photo-1514933651103-005eec06c04b': '/images/reserve.jpg',
  'photo-1470229722913-7c0e2dbbafd3': '/images/dj.jpg',
  'photo-1522778119026-d647f0596c20': '/images/football.jpg',
  'photo-1516280440614-37939bbacd81': '/images/acoustic.jpg',
  'photo-1514362545857-3bc16c4c7d1b': '/images/cocktail.jpg',
  'photo-1530103862676-de8c9debad1d': '/images/birthday.jpg',
  'photo-1543466835-00a7907e9de1': '/images/pet.jpg',
  'photo-1568901346375-23c9450c58cd': '/images/burger.jpg',
  'photo-1527477396000-e27163b481c2': '/images/wings.jpg',
  'photo-1509042239860-f550ce710b93': '/images/coffee.jpg',
  'photo-1551506885-7e5f2df2d26c': '/images/tacos.jpg',
  'photo-1579751626657-72bc17010498': '/images/pizza.jpg',
}
export const photo = (id: string) => localPhotos[id] ?? '/images/hero.jpg'
