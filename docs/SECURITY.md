# Seguridad y alcance de privacidad

La beta valida datos básicos en el navegador, evita HTML proporcionado por el usuario y no guarda claves API. Esto no equivale a autenticación ni certificación de cumplimiento. El panel está abierto y el almacenamiento es modificable por el usuario. Para operación con clientes reales, implementar controles técnicos y organizativos adecuados a la Ley 1581 de 2012, política informada, retención, acceso y eliminación en un backend seguro.

El backend de demostración escucha en la red local sin autenticación. Úsalo solo en una red controlada con datos ficticios; no lo expongas directamente a Internet.

La migración `supabase/migrations/202612110001_initial_booking.sql` habilita RLS, evita escrituras anónimas directas a reservas y agrega una restricción de exclusión para intervalos de mesa. Es una base inicial aún no aplicada ni probada en una instancia Supabase. Falta completar y probar Auth/MFA, funciones transaccionales para reservas públicas, autorización por rol y auditoría antes de operar con datos reales. El endpoint local de OpenAI solo habilita consulta de disponibilidad y no crea reservas. Las operaciones de reservas aun no usan Supabase. Auth/MFA y autorizacion por rol deben completarse y probarse antes de operar con datos reales.
