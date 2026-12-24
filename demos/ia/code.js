export default [
['Python', ['Corta os documentos em trechos, com um pouco de sobra entre um e outro.', 'Splits documents into passages, with a little overlap between them.'], `def split(text: str, size: int = 90, overlap: int = 15) -> Iterator[str]:
    words = text.split()
    for start in range(0, max(len(words) - overlap, 1), size - overlap):
        yield " ".join(words[start:start + size])`],
['FastAPI', ['Recebe a pergunta e devolve a resposta aos poucos, já com as fontes.', 'Takes the question and streams the answer back, sources included.'], `@router.post("/ask")
async def ask(body: Question, user: CurrentUser):
    passages = await retrieve(body.text, allowed=user.collections)
    if not passages:
        return {"answer": None, "reason": "not_in_base"}
    return StreamingResponse(write_answer(body.text, passages))`],
['pgvector', ['Busca por significado dentro do próprio PostgreSQL, com a permissão no mesmo filtro.', 'Search by meaning inside PostgreSQL itself, with permissions in the same filter.'], `CREATE INDEX ON passage USING hnsw (embedding vector_cosine_ops);

SELECT id, document_id, body,
       1 - (embedding <=> :question) AS similarity
FROM   passage
WHERE  collection_id = ANY(:allowed)
ORDER  BY embedding <=> :question
LIMIT  20;`],
['Ollama', ['Roda o modelo em servidor próprio. Assunto sensível não sai de casa.', 'Runs the model on our own server. Sensitive subjects never leave the house.'], `services:
  ollama:
    image: ollama/ollama
    volumes: [models:/root/.ollama]
    networks: [internal]      # no route to the internet`],
['LiteLLM', ['Uma porta só para todos os modelos, com limite de gasto e plano B.', 'One door to every model, with a spending limit and a fallback.'], `response = await litellm.acompletion(
    model="local" if is_sensitive(question) else "external",
    messages=build_messages(question, passages),
    fallbacks=["local"],
    metadata={"team": user.team},     # usage per team
)`],
['DSPy', ['Troca o ajuste manual de instruções por medição contra um gabarito.', 'Replaces hand-tuned instructions with measurement against an answer key.'], `class Answer(dspy.Signature):
    """Answer only from the passages. Cite the ones used."""
    question: str = dspy.InputField()
    passages: list[str] = dspy.InputField()
    answer: str = dspy.OutputField()
    sources: list[int] = dspy.OutputField()

program = dspy.MIPROv2(metric=cites_the_right_source).compile(
    dspy.ChainOfThought(Answer), trainset=exam)`],
['GitHub Actions', ['Refaz a prova a cada mudança. Se a nota cai, a versão não vai ao ar.', 'Retakes the exam on every change. If the score drops, the version does not ship.'], `jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pytest tests/
      - run: python -m evals.run --min-score 0.90
  deploy:
    needs: quality`],
['Oracle Cloud', ['Hospeda os contêineres, com a base de dados fora da internet.', 'Hosts the containers, with the database off the internet.'], `resource "oci_core_subnet" "data" {
  cidr_block                 = "10.0.2.0/24"
  prohibit_public_ip_on_vnic = true      # database is never public
  vcn_id                     = oci_core_vcn.main.id
  compartment_id             = var.compartment_id
}`]
];
