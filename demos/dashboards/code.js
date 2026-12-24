export default [
['Angular', ['A tela guarda os filtros em sinais e pede de novo quando algum muda.', 'The screen keeps filters in signals and asks again when one changes.'], `readonly filters = signal<Filters>({ from: 1, to: 12, topic: null });

readonly panel = resource({
  request: () => this.filters(),
  loader: ({ request }) => firstValueFrom(this.api.panel(request)),
});`],
['ng-zorro', ['Tabela, filtros e avisos prontos, com ordenação e estado vazio.', 'Ready-made table, filters and notices, with sorting and an empty state.'], `<nz-table [nzData]="rows()" [nzNoResult]="noAccess" nzSize="small">
  <thead><tr>
    <th [nzSortFn]="byEntity">Entity</th>
    <th [nzSortFn]="byOnTime" nzAlign="right">On time</th>
  </tr></thead>
</nz-table>`],
['Django', ['Decide o recorte pelo usuário da sessão, nunca pelo que a tela mandou.', 'Sets the scope from the session user, never from what the screen sent.'], `def panel(request):
    allowed = set(request.user.entities.values_list("id", flat=True))
    asked = request.GET.get("entity")
    if asked and int(asked) not in allowed:
        raise PermissionDenied
    ids = sorted([int(asked)] if asked else allowed)

    key = f"panel:{ids}:{period(request)}"   # scope is part of the key
    return JsonResponse(cache.get_or_set(key, lambda: query(ids), 300))`],
['SQL Server', ['Agrega no banco, com parâmetros e um índice que cobre a consulta.', 'Aggregates in the database, with parameters and an index that covers the query.'], `CREATE INDEX ix_requests_panel
    ON requests (entity_id, month, topic_id)
    INCLUDE (opened, on_time, days);

SELECT entity_id, month, SUM(opened) AS opened
FROM   requests
WHERE  entity_id IN (@e0, @e1) AND month BETWEEN @from AND @to
GROUP  BY entity_id, month;`]
];
