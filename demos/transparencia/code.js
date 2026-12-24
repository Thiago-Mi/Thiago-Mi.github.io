export default [
['Angular', ['As telas do órgão: avaliação, plano e acompanhamento.', 'The public body’s screens: assessment, plan and follow-up.'], `readonly tasks = input.required<Task[]>();
readonly late = computed(() =>
  this.tasks().filter(t => !t.evidence && t.dueDate < today()));

@if (late().length) {
  <app-notice kind="warning">{{ late().length }} overdue</app-notice>
}`],
['React', ['A página pública do selo, leve e aberta a qualquer cidadão.', 'The public seal page, light and open to any citizen.'], `export function SealPage({ slug }) {
  const { data } = useQuery({ queryKey: ["seal", slug], queryFn: () => getSeal(slug) });
  if (!data) return <Skeleton />;
  return <Seal level={data.level} index={data.index} updatedAt={data.updatedAt} />;
}`],
['Tailwind', ['Um conjunto só de cores e espaços, igual nas duas aplicações.', 'One set of colours and spacing, the same in both applications.'], `@theme {
  --color-seal-gold: #008a45;
  --color-seal-silver: #5d6b7e;
  --color-late: #b00020;
}

<span class="rounded-full bg-late px-3 py-1 font-bold text-white">Overdue</span>`],
['Django', ['O domínio e a regra do selo, com o órgão preso à sessão.', 'The domain and the seal rule, with the public body tied to the session.'], `class TenantQuerySet(models.QuerySet):
    def for_request(self, request):
        return self.filter(org_id=request.tenant.id)

class Task(models.Model):
    org = models.ForeignKey(Org, on_delete=models.PROTECT)
    criterion = models.ForeignKey(Criterion, on_delete=models.PROTECT)
    due_date = models.DateField()
    objects = TenantQuerySet.as_manager()`],
['DRF', ['Valida cada pedido. Sem evidência, a tarefa não fecha.', 'Validates each request. Without evidence, a task does not close.'], `class CompleteTask(serializers.Serializer):
    evidence = serializers.URLField()

    def validate_evidence(self, url):
        if not url.startswith("https://"):
            raise serializers.ValidationError("Use the public https address.")
        return url`],
['PostgreSQL', ['Segunda tranca: o próprio banco recusa linhas de outro órgão.', 'A second lock: the database itself refuses rows from another body.'], `ALTER TABLE task ENABLE ROW LEVEL SECURITY;

CREATE POLICY only_my_org ON task
    USING (org_id = current_setting('app.org_id')::int);`],
['Celery', ['Monta o relatório em segundo plano e avisa quando fica pronto.', 'Builds the report in the background and tells you when it is ready.'], `@shared_task(autoretry_for=(OSError,), retry_backoff=True, max_retries=5)
def build_report(org_id: int, year: int) -> int:
    pdf = render_pdf("report.html", snapshot(org_id, year))
    report = Report.objects.create(org_id=org_id, year=year, file=pdf)
    notify(org_id, report)
    return report.id`],
['Docker', ['Site, tarefas e banco sobem juntos, iguais em todo ambiente.', 'Site, background tasks and database start together, the same everywhere.'], `services:
  web:    { build: ., command: gunicorn core.wsgi }
  worker: { build: ., command: celery -A core worker }
  db:     { image: postgres:17, volumes: [data:/var/lib/postgresql/data] }
  redis:  { image: redis:7 }`]
];
