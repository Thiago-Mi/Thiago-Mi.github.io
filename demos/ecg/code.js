export default [
['Python', ['Aplica o portão: cada critério é uma função, e o exame só passa se cumprir todos.', 'Runs the gate: each criterion is a function, and the exam passes only if it meets them all.'], `CRITERIA = {
    "atrial_fibrillation": [irregular_intervals, no_p_wave],
    "sinus_rhythm": [rate_between(50, 100), regular_intervals, p_wave_before_qrs],
}

def gate(exam: Exam, label: str) -> Verdict:
    failed = [c.__name__ for c in CRITERIA[label] if not c(exam)]
    return Verdict(accepted=not failed, failed=failed)

with ProcessPoolExecutor() as pool:            # one exam per core
    verdicts = list(pool.map(gate, exams, labels))`],
['NeuroKit2', ['Limpa o sinal, acha os picos e dá uma nota de qualidade a cada exame.', 'Cleans the signal, finds the peaks and scores the quality of each exam.'], `clean = nk.ecg_clean(signal, sampling_rate=hz)
_, info = nk.ecg_peaks(clean, sampling_rate=hz)
quality = nk.ecg_quality(clean, rpeaks=info["ECG_R_Peaks"], sampling_rate=hz)

if quality.mean() < MIN_QUALITY:
    skip(record, reason="noisy signal")`],
['TensorFlow', ['Treina o gerador e mostra, com Grad-CAM, que parte do exame pesou na resposta.', 'Trains the generator and shows, with Grad-CAM, which part of the exam weighed on the answer.'], `def grad_cam(model, image, layer, target):
    view = keras.Model(model.input, [model.get_layer(layer).output, model.output])
    with tf.GradientTape() as tape:
        maps, scores = view(image[None])
        score = scores[:, target]
    weights = tf.reduce_mean(tape.gradient(score, maps), axis=(1, 2))
    heat = tf.nn.relu(tf.reduce_sum(maps[0] * weights[0], axis=-1))
    return heat / (tf.reduce_max(heat) + 1e-8)`],
['Keras', ['Descreve a rede que lê o exame como imagem e pode apontar mais de um achado.', 'Describes the network that reads the exam as an image and may report more than one finding.'], `x = inputs = keras.Input((224, 224, 1))
for filters in (32, 64, 128):
    x = keras.layers.Conv2D(filters, 3, padding="same", activation="relu")(x)
    x = channel_attention(x)
    x = keras.layers.MaxPooling2D()(x)
x = keras.layers.GlobalAveragePooling2D()(x)
outputs = keras.layers.Dense(FINDINGS, activation="sigmoid")(x)

model = keras.Model(inputs, outputs)
model.compile("adam", keras.losses.BinaryFocalCrossentropy(apply_class_balancing=True),
              metrics=[keras.metrics.AUC(multi_label=True)])`],
['Django', ['Guarda cada experimento com os ajustes usados, para poder repetir.', 'Stores each experiment with its settings, so it can be repeated.'], `class Experiment(models.Model):
    seed = models.PositiveIntegerField()
    settings = models.JSONField()
    with_synthetic = models.BooleanField()
    recall_by_class = models.JSONField(null=True)

    class Meta:
        constraints = [models.UniqueConstraint(
            fields=["seed", "with_synthetic", "settings"], name="one_run_each")]`],
['React', ['Mostra o traçado e o palpite do modelo para quem revisa.', 'Shows the trace and the model’s guess to whoever reviews it.'], `export function ExamReview({ exam }) {
  return (
    <section aria-label={\`Exam \${exam.id}\`}>
      <Trace samples={exam.samples} hz={exam.hz} />
      {exam.guesses.map((g) => (
        <Guess key={g.rhythm} name={g.rhythm} chance={g.probability} />
      ))}
    </section>
  );
}`]
];
