function criarTabela(seletor, tituloArquivo, opcoesExtras = {}) {
  const exportar = { columns: ':not(.sem-exportar)' };

  return new DataTable(seletor, {
    language: { url: 'https://cdn.datatables.net/plug-ins/2.1.8/i18n/pt-BR.json' },

    pageLength: 10,

    layout: {
      topStart: {
        buttons: {
          dom: { button: { className: 'btn' } },
          buttons: [
            {
              extend: 'excelHtml5',
              text: '<i class="bi bi-file-earmark-excel me-1" aria-hidden="true"></i> Excel',
              className: 'btn-outline-success btn-sm',
              title: tituloArquivo,
              exportOptions: exportar
            },
            {
              extend: 'pdfHtml5',
              text: '<i class="bi bi-file-earmark-pdf me-1" aria-hidden="true"></i> PDF',
              className: 'btn-outline-danger btn-sm',
              title: `ÓleoCerto · ${tituloArquivo}`,
              exportOptions: exportar
            }
          ]
        }
      },
      topEnd: 'search',
      bottomStart: 'info',
      bottomEnd: 'paging'
    },

    columnDefs: [{ targets: 'sem-ordenar', orderable: false }],

    ...opcoesExtras
  });
}
