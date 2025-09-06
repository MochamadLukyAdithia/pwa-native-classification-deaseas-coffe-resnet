if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) =>
        console.log("Service Worker berhasil didaftarkan:", registration.scope)
      )
      .catch((error) =>
        console.error("Pendaftaran Service Worker gagal:", error)
      );
  });
}

let model;
const CLASS_NAMES = ["sakit", "sehat"];
const MODEL_PATH = "/assets/model_web/model.json"; 

const mainContent = document.getElementById("main-content");
const loader = document.getElementById("loader");
const imageInput = document.getElementById("image-input");
const imagePreviewContainer = document.getElementById("image-preview-container");
const imagePreview = document.getElementById("image-preview");
const resultContainer = document.getElementById("result-container");
const resultText = document.getElementById("result-text");
const confidenceText = document.getElementById("confidence-text");

const loadModel = async () => {
  console.log("Memuat model dari:", MODEL_PATH);
  try {
    await tf.ready(); 
    model = await tf.loadLayersModel(MODEL_PATH);
    console.log("Model berhasil dimuat:", model);

    const statusText = mainContent.querySelector("p");
    if (statusText) {
      statusText.innerText = "Aplikasi siap! Silakan pilih gambar.";
    }
  } catch (error) {
    console.error("Gagal memuat model:", error);
    alert(
      "Gagal memuat model. Pastikan file model.json dan shard .bin ada di /assets/model_web/"
    );
  }
};

const predict = async (imageElement) => {
  if (!model) {
    alert("Model belum dimuat. Mohon tunggu.");
    return;
  }

  loader.classList.remove("hidden");
  resultContainer.classList.add("hidden");

  let tensor;
  try {
    tensor = tf.browser.fromPixels(imageElement);

    const resizedTensor = tf.image.resizeBilinear(tensor, [224, 224]);
    const expandedTensor = resizedTensor.expandDims(0).toFloat().div(tf.scalar(255));

    const predictions = await model.predict(expandedTensor).data();

    const highestProbIndex = predictions.indexOf(Math.max(...predictions));
    const predictedClass = CLASS_NAMES[highestProbIndex];
    const confidence = (Math.max(...predictions) * 100).toFixed(2);

    resultText.innerText = predictedClass;
    confidenceText.innerText = `Tingkat Keyakinan: ${confidence}%`;
    resultContainer.classList.remove("hidden");
  } catch (error) {
    console.error("Terjadi kesalahan saat prediksi:", error);
    alert("Gagal melakukan prediksi.");
  } finally {
    if (tensor) tensor.dispose();
    loader.classList.add("hidden");
  }
};

imageInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.src = e.target.result;
      imagePreviewContainer.classList.remove("hidden");
      resultContainer.classList.add("hidden");

      imagePreview.onload = () => predict(imagePreview);
    };
    reader.readAsDataURL(file);
  }
});

window.addEventListener("load", loadModel);
