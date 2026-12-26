// Por qué: las pruebas de navegador no pueden llegar nunca al servidor de estadísticas real ni sumar visitas;
// Edge no resuelve estos dominios (las rutas de Playwright siguen funcionando, van antes del DNS).
// Sin proxy, porque con uno sería el proxy quien resolvería el nombre
export const OFFLINE_ARGS = [
  '--host-resolver-rules=MAP stats.vpelaez.com ~NOTFOUND, MAP vpelaez.com ~NOTFOUND',
  '--no-proxy-server',
]
