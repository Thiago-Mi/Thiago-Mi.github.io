export default [
['Python', ['Conduz a análise: lê, limpa, mede e grava, sempre com o mesmo resultado.', 'Runs the analysis: reads, cleans, measures and saves, always with the same result.'], `LEGAL_LIMIT = 30   # days, Law 13.460/2017, article 16

def diagnose(path: Path, today: date) -> Report:
    raw = read_any(path)            # csv, xlsx or json
    data, issues = clean(raw)
    data["late"] = days_open(data, today) > LEGAL_LIMIT
    return Report(by_district(data), by_topic(data), issues)`],
['Pandas', ['Junta grafias, datas e registros repetidos e agrega por bairro e tema.', 'Merges spellings, dates and repeated records, then aggregates by district and topic.'], `data = (raw
    .drop_duplicates("protocol")
    .assign(
        district=lambda d: d["district"].map(normalise).map(OFFICIAL_NAME),
        opened=lambda d: pd.to_datetime(d["opened"], format="mixed", dayfirst=True)))

late = data.groupby(["district", "topic"])["late"].agg(["size", "mean"])`],
['SQLAlchemy', ['Busca os registros no banco da ouvidoria e grava o resultado tratado.', 'Fetches records from the ombudsman database and stores the treated result.'], `query = (select(Report.protocol, Report.district, Report.opened, Report.closed)
         .where(Report.city_id == city_id, Report.opened >= start))

with engine.begin() as db:
    raw = pd.read_sql(query, db)
    clean(raw).to_sql("report_clean", db, if_exists="append", index=False)`],
['Folium', ['Desenha o mapa por bairro, com a cor seguindo a taxa de atraso.', 'Draws the map by district, with colour following the late rate.'], `city = folium.Map(location=CENTER, zoom_start=12, tiles="cartodbpositron")
folium.Choropleth(
    geo_data=districts, data=late, columns=["district", "rate"],
    key_on="feature.properties.name", fill_color="Greens",
    legend_name="Answers after the deadline",
).add_to(city)`],
['Plotly', ['Mostra em quantos dias a resposta sai, com o prazo legal marcado.', 'Shows how many days an answer takes, with the legal deadline marked.'], `fig = px.histogram(answered, x="days", color="late", nbins=10)
fig.add_vline(x=LEGAL_LIMIT, line_width=3, annotation_text="30 days")
fig.update_layout(bargap=0.04, showlegend=True)`],
['Streamlit', ['Põe a análise em uma tela com filtros, para o gestor usar sem instalar nada.', 'Puts the analysis on a screen with filters, so managers use it with nothing to install.'], `topic = st.segmented_control("Topic", TOPICS)
view = data if topic is None else data[data["topic"] == topic]

left, right = st.columns([2, 1])
left.plotly_chart(days_chart(view), use_container_width=True)
right.dataframe(by_district(view), hide_index=True)`]
];
