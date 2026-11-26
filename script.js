const videoElement = document.getElementById('input_video');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
const loadingText = document.getElementById('loading');

// Tombol katalog
const shirtOptions = document.querySelectorAll('.shirt-option');
let currentShirtImg = new Image();
currentShirtImg.src = 'https://raw.githubusercontent.com/google/mediapipe/master/mediapipe/examples/desktop/pose_tracking/pose_tracking_cpu.png'; 

// Handler ganti baju
shirtOptions.forEach(btn => {
    btn.addEventListener('click', () => {
        shirtOptions.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Di sini ganti source gambar baju
        currentShirtImg.src = btn.dataset.src;
    });
});

function onResults(results) {
    // Hilangkan loading jika pose sudah terdeteksi
    if (loadingText) loadingText.style.display = 'none';

    // Atur ukuran canvas sesuai video
    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    // 1. Gambar video kamera ke canvas
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    // 2. Jika tubuh terdeteksi, gambar overlay baju
    if (results.poseLandmarks) {
        const landmarks = results.poseLandmarks;

        // Koordinat kunci (Index 11, 12, 23, 24)
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];

        // Hitung Lebar & Posisi Baju
        // Kita hitung jarak antara bahu kiri dan kanan
        const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x) * canvasElement.width;
        const shirtWidth = shoulderWidth * 2.2; // Sedikit lebih lebar dari bahu
        
        // Hitung Tinggi Baju (Bahu ke Pinggang)
        const torsoHeight = Math.abs(leftShoulder.y - leftHip.y) * canvasElement.height;
        const shirtHeight = torsoHeight * 1.5;

        // Posisi Tengah (antara bahu)
        const centerX = ((leftShoulder.x + rightShoulder.x) / 2) * canvasElement.width;
        const centerY = ((leftShoulder.y + leftHip.y) / 2) * canvasElement.height;

        // Gambar Baju (Overlay)
        const drawX = centerX - (shirtWidth / 2);
        const drawY = (leftShoulder.y * canvasElement.height) - (shirtHeight * 0.1); 

        canvasCtx.drawImage(currentShirtImg, drawX, drawY, shirtWidth, shirtHeight);
    }

    canvasCtx.restore();
}

// Inisialisasi Pose Detection
const pose = new Pose({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
    }
});

pose.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

pose.onResults(onResults);

// Setup Kamera
const camera = new Camera(videoElement, {
    onFrame: async () => {
        await pose.send({image: videoElement});
    },
    width: 640,
    height: 480
});

camera.start();
