export default [
['Python', ['Lê cada formato, padroniza o texto e aplica as regras.', 'Reads each format, standardises the text and applies the rules.'], `def classify(text: str, rules: list[Rule]) -> list[Match]:
    plain = strip_accents(text).lower()
    return [
        Match(rule.topic, word=m.group(), at=m.span())   # keeps the reason
        for rule in rules
        for m in rule.pattern.finditer(plain)
    ]`],
['PostgreSQL', ['Guarda mensagens sem repetição, com o motivo de cada tema e o histórico das verificações.', 'Stores messages without repeats, with the reason for each topic and the history of checks.'], `INSERT INTO message (fingerprint, channel, body)
VALUES (%s, %s, %s)
ON CONFLICT (fingerprint) DO NOTHING;

SELECT check_id, ok,
       LAG(ok) OVER (PARTITION BY check_id ORDER BY round_id) AS before
FROM   portal_check;`],
['Playwright', ['Abre o portal como um cidadão abriria e guarda a prova do que viu.', 'Opens the portal the way a citizen would and keeps proof of what it saw.'], `async def spending_is_published(page: Page) -> Check:
    await page.goto(portal.url)
    link = page.get_by_role("link", name=re.compile("spending", re.I))
    if not await link.count():
        return Check(ok=False, proof=await page.screenshot())
    await link.first.click()
    return Check(ok=await page.locator("table tbody tr").count() > 0,
                 proof=await page.screenshot())`]
];
