// ============================================================================
// MÓDULO: utilidades compartidas
// Funciones base usadas por varios módulos
// ============================================================================

const btn=(t,f,c='')=>el('button',t,{onclick:f,className:c});
window.btn=btn;
