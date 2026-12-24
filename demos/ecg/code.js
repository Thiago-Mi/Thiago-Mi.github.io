export default [
['Python', ['Prepara os exames: remove ruído, corta em janelas e separa por paciente.', 'Prepares the exams: removes noise, cuts windows and splits by patient.'], `def windows(record, seconds=10):
    signal = bandpass(record.signal, 0.5, 40, record.hz)
    size = seconds * record.hz
    for start in range(0, len(signal) - size + 1, size):
        yield zscore(signal[start:start + size])

# the same patient never appears in both training and test
train, test = split_by_patient(records, test_size=0.2, seed=42)`],
['TensorFlow', ['Alimenta o treino em lotes e calcula o ajuste do gerador de sinais.', 'Feeds training in batches and computes the updates for the signal generator.'], `@tf.function
def generator_step(real, labels):
    noise = tf.random.normal([tf.shape(real)[0], LATENT])
    with tf.GradientTape() as tape:
        fake = generator([noise, labels], training=True)
        loss = -tf.reduce_mean(critic([fake, labels], training=True))
    grads = tape.gradient(loss, generator.trainable_variables)
    optimizer.apply_gradients(zip(grads, generator.trainable_variables))
    return loss`],
['Keras', ['Descreve a rede que classifica o traçado.', 'Describes the network that classifies the trace.'], `model = keras.Sequential([
    keras.layers.Input((WINDOW, LEADS)),
    keras.layers.Conv1D(32, 15, strides=2, activation="relu"),
    keras.layers.BatchNormalization(),
    keras.layers.Conv1D(64, 9, strides=2, activation="relu"),
    keras.layers.GlobalAveragePooling1D(),
    keras.layers.Dense(CLASSES, activation="softmax"),
])
model.compile("adam", "sparse_categorical_crossentropy", metrics=["accuracy"])`],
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
