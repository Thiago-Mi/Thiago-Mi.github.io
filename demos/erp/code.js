export default [
['React', ['Mostra só as ações possíveis agora e explica as bloqueadas.', 'Shows only the actions possible now and explains the blocked ones.'], `function Actions({ contract }) {
  const { data = [] } = useQuery({
    queryKey: ["actions", contract.id, contract.version],
    queryFn: () => api.get(\`/contracts/\${contract.id}/actions\`),
  });
  return data.map((a) => (
    <Button key={a.id} disabled={!!a.blockedBy} title={a.blockedBy}
            onClick={() => run(a)}>{a.name}</Button>
  ));
}`],
['Django', ['Guarda o domínio, as permissões e a administração.', 'Holds the domain, the permissions and the admin.'], `class Contract(models.Model):
    state = models.CharField(choices=State.choices, default=State.DRAFT)
    version = models.PositiveIntegerField(default=1)

    class Meta:
        permissions = [("approve_contract", "Can approve"),
                       ("sign_contract", "Can sign")]`],
['FastAPI', ['Expõe a ação e recusa o que o papel não permite.', 'Exposes the action and refuses what the role does not allow.'], `@router.post("/contracts/{id}/actions/{action}")
def run(id: int, action: Action, user: CurrentUser, db: Session):
    contract = db.get(Contract, id, with_for_update=True)
    if not user.can(action, contract):
        raise HTTPException(403, "Your role cannot do this")
    return contract.apply(action, by=user)`],
['SQL Server', ['Guarda as linhas do histórico e responde “como estava em tal mês”.', 'Keeps the history rows and answers “what was it like in that month”.'], `SELECT field, value, month
FROM (
    SELECT field, value, month,
           ROW_NUMBER() OVER (PARTITION BY field
                              ORDER BY month DESC, id DESC) AS rn
    FROM   contract_history
    WHERE  contract_id = @id AND month <= @month
) h
WHERE rn = 1;`],
['T-SQL', ['Impede alterar ou apagar uma linha já gravada, até por fora do sistema.', 'Stops a stored row from being changed or deleted, even from outside the system.'], `CREATE TRIGGER trg_history_is_final
ON contract_history
INSTEAD OF UPDATE, DELETE
AS
    THROW 50001, 'History rows are final. Insert a new one.', 1;`],
['OAuth2/OIDC', ['Um login só para todos os sistemas, com os papéis dentro do token.', 'One sign-in for every system, with the roles inside the token.'], `def current_user(token: str = Depends(oauth2)) -> User:
    claims = jwt.decode(token, jwks.key_for(token),
                        algorithms=["RS256"], audience="erp")
    return User(id=claims["sub"], roles=claims["roles"])`],
['Docker', ['O mesmo pacote roda na máquina de quem desenvolve e no servidor.', 'The same package runs on the developer’s machine and on the server.'], `services:
  api:
    build: ./api
    env_file: .env
    depends_on: { db: { condition: service_healthy } }
  web:
    build: ./web
    ports: ["443:443"]`]
];
