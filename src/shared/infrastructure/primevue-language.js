export function primeVueLanguage(spanish, base) {
  if (!spanish) return structuredClone(base);
  return { ...structuredClone(base), emptyFilterMessage: 'No se encontraron resultados',
    emptyMessage: 'No hay opciones disponibles', emptySearchMessage: 'No se encontraron resultados',
    searchMessage: '{0} resultados disponibles', selectionMessage: '{0} elementos seleccionados',
    emptySelectionMessage: 'Ningún elemento seleccionado',
    aria: { ...base.aria, close:'Cerrar', previous:'Anterior', next:'Siguiente',
      navigation:'Navegación', firstPageLabel:'Primera página', lastPageLabel:'Última página',
      nextPageLabel:'Página siguiente', prevPageLabel:'Página anterior', pageLabel:'Página {page}',
      rowsPerPageLabel:'Filas por página', selectRow:'Fila seleccionada', unselectRow:'Fila no seleccionada',
      showFilterMenu:'Mostrar filtros', hideFilterMenu:'Ocultar filtros',
      selectAll:'Todos los elementos seleccionados', unselectAll:'Ningún elemento seleccionado' } };
}
