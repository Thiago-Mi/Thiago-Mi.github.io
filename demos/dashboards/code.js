export default [
['Angular', ['A tela guarda os filtros em sinais e pede de novo quando algum muda.', 'The screen keeps filters in signals and asks again when one changes.'], `readonly filters = signal<Filters>({ from: 1, to: 12, topic: null });

readonly panel = resource({
  request: () => this.filters(),
  loader: ({ request }) => firstValueFrom(this.api.panel(request)),
});`],
['Streamlit', ['Onde a ideia nasce: um protótipo em Python que o gestor testa antes de virar sistema.', 'Where the idea starts: a Python prototype that managers try before it becomes a system.'], `entity = st.selectbox("Entity", allowed_entities(user))
goal = st.slider("On-time target", 50, 100, 90)

now = on_time_rate(data, entity)
st.metric("On time", f"{now:.0%}", f"{now - goal / 100:+.0%} from the target")
st.dataframe(needed_per_month(data, entity, goal))   # the simulator`],
['DRF', ['Entrega os números em um contrato fixo, com permissão conferida em cada pedido.', 'Delivers the numbers in a fixed contract, with permission checked on every request.'], `class PanelView(APIView):
    permission_classes = [IsAuthenticated, CanSeeEntity]

    def get(self, request):
        filters = PanelFilters(data=request.query_params)
        filters.is_valid(raise_exception=True)
        return Response(PanelSerializer(panel(request.user, filters)).data)`],
['SQLAlchemy', ['Leva o dado do SQL Server corporativo até a aplicação, em partes.', 'Takes data from the corporate SQL Server to the application, in chunks.'], `with source.connect() as src, target.begin() as dst:
    rows = src.execution_options(yield_per=5_000).execute(
        select(Request).where(Request.changed_at > last_run))
    for chunk in rows.mappings().partitions():
        dst.execute(upsert(RequestFact), [to_fact(r) for r in chunk])`],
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
